import crypto from "crypto";
import fs from "fs";
import path from "path";
import { parseCliArgs, validateEpisode } from "./lib/episode-utils.mjs";
import {
  WORKFLOW_FILE,
  checkGitSafety,
  createEpisodeBundle,
  ensureGhAuthenticated,
  formatBytes,
  formatDuration,
  getPersistentCacheTag,
  resolveRemoteSourceCommit,
  resolveRepo,
  runGh,
  runGhJson,
  saveRunState,
  sleepMs,
} from "./lib/cloud-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

function buildJobId(episodeId) {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:T.Z]/g, "")
    .slice(0, 14);
  const rand = crypto.randomBytes(3).toString("hex");
  return `${stamp}-${rand}-${episodeId}`.slice(0, 64);
}

function findDispatchedRun(repo, jobId, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const runs = runGhJson([
      "run",
      "list",
      "--repo",
      repo,
      "--workflow",
      WORKFLOW_FILE,
      "--limit",
      "15",
      "--json",
      "databaseId,displayTitle,status,conclusion,url,createdAt,headSha",
    ]);
    const match = runs.find(
      (r) => typeof r.displayTitle === "string" && r.displayTitle.includes(jobId),
    );
    if (match) return match;
    sleepMs(3000);
  }
  return null;
}

try {
  const validation = validateEpisode(flags.id, {
    mode: "video",
    requireNarration: Boolean(flags["require-narration"]),
  });

  if (!validation.ok) {
    console.error(
      `[cloud:submit] Validation failed for "${validation.paths?.id ?? flags.id}":`,
    );
    for (const err of validation.errors) {
      console.error(`  [ERR] ${err}`);
    }
    process.exit(1);
  }

  for (const warn of validation.warnings) {
    console.warn(`[WARN] ${warn}`);
  }

  const gitSafety = checkGitSafety();
  if (!gitSafety.ok) {
    console.error("[cloud:submit] Git safety check failed:");
    for (const err of gitSafety.errors) {
      console.error(`  [ERR] ${err}`);
    }
    console.error(
      "Unstage forbidden or oversized files before submitting (never force-add ignored files).",
    );
    process.exit(1);
  }

  const episodeId = validation.paths.id;
  const repo = resolveRepo(flags.repo);
  const smokeTest = Boolean(flags.smoke || flags["smoke-test"]);
  const videoOnly = Boolean(flags["video-only"] || flags["no-poster"]);
  const dryRun = Boolean(flags["dry-run"]);
  const watch = Boolean(flags.watch);

  const renderMode = flags["poster-only"]
    ? "POSTER_ONLY"
    : flags.preview
      ? "PREVIEW"
      : flags.partial
        ? "PARTIAL"
        : flags.full
          ? "FULL"
          : String(flags["render-mode"] ?? "AUTO").trim().toUpperCase();
  const cacheReleaseTag = getPersistentCacheTag(episodeId);

  const fps =
    flags.fps !== undefined ? Number(flags.fps) : Number(validation.episode.fps || 120);
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new Error(`Invalid --fps value: ${flags.fps}`);
  }

  const crf =
    typeof flags.crf === "string" && flags.crf.trim() ? flags.crf.trim() : "17";
  const frames =
    typeof flags.frames === "string" && flags.frames.trim()
      ? flags.frames.trim()
      : "";

  const jobId = buildJobId(episodeId);
  const releaseTag = `cloud-render-${jobId}`;

  let sourceSha = "dry-run-local";
  let dispatchRef = "main";

  if (!dryRun) {
    ensureGhAuthenticated();
    const resolved = resolveRemoteSourceCommit(repo, flags.ref);
    sourceSha = resolved.sourceSha;
    dispatchRef = resolved.dispatchRef;
    if (!resolved.matchesLocalHead) {
      console.warn(
        `[WARN] Remote commit ${sourceSha.slice(0, 7)} differs from local HEAD. Using exact remote commit ${sourceSha}.`,
      );
    }
  }

  console.log(`Packaging episode "${episodeId}" for GitHub Actions cloud render...`);
  const bundle = createEpisodeBundle({
    episodeId,
    jobId,
    sourceSha,
    validation,
  });

  console.log(`  Repository  : ${repo}`);
  console.log(`  Mode        : ${smokeTest ? `smoke-5s (0-${fps * 5 - 1} @ ${fps} FPS)` : `${renderMode} (${fps} FPS)`}`);
  console.log(`  Cache Tag   : ${cacheReleaseTag} (persistent across runs)`);
  console.log(`  Auto-Poster : ${videoOnly ? "disabled (--video-only)" : "enabled (InstagramPoster -> poster.png)"}`);
  console.log(`  Source SHA  : ${sourceSha}`);
  console.log(`  Bundle      : ${bundle.zipPath}`);
  console.log(
    `  Files       : ${bundle.manifest.fileCount} file(s), raw ${formatBytes(bundle.manifest.totalRawBytes)}, zip ${formatBytes(bundle.zipSize)}`,
  );

  if (dryRun) {
    console.log("");
    console.log("Dry-run complete (no GitHub Release created, no workflow dispatched).");
    console.log("No fallback to local rendering performed.");
    process.exit(0);
  }

  console.log(`Uploading temporary private GitHub Release asset (${releaseTag})...`);
  runGh([
    "release",
    "create",
    releaseTag,
    bundle.zipPath,
    "--repo",
    repo,
    "--target",
    sourceSha,
    "--prerelease",
    "--title",
    `Cloud Render Asset Bundle: ${episodeId} (${jobId})`,
    "--notes",
    `Temporary private asset bundle for episode ${episodeId}. Safe to delete after cloud download via \`npm run cloud:cleanup -- --run <run_id>\`.`,
  ]);

  console.log(`Dispatching workflow ${WORKFLOW_FILE} on ref "${dispatchRef}"...`);
  const dispatchArgs = [
    "workflow",
    "run",
    WORKFLOW_FILE,
    "--repo",
    repo,
    "--ref",
    dispatchRef,
    "-f",
    `episode_id=${episodeId}`,
    "-f",
    `release_tag=${releaseTag}`,
    "-f",
    `source_sha=${sourceSha}`,
    "-f",
    `job_id=${jobId}`,
    "-f",
    `smoke_test=${smokeTest ? "true" : "false"}`,
    "-f",
    `video_only=${videoOnly ? "true" : "false"}`,
    "-f",
    `fps=${String(fps)}`,
    "-f",
    `crf=${crf}`,
    "-f",
    `render_mode=${renderMode}`,
    "-f",
    `cache_release_tag=${cacheReleaseTag}`,
  ];
  if (frames) {
    dispatchArgs.push("-f", `frames=${frames}`);
  }

  try {
    runGh(dispatchArgs);
  } catch (err) {
    console.error("[cloud:submit] Workflow dispatch failed; cleaning up temporary Release...");
    runGh(["release", "delete", releaseTag, "--repo", repo, "--yes", "--cleanup-tag"], {
      allowFailure: true,
    });
    throw err;
  }

  console.log("Waiting for GitHub Actions run ID...");
  const run = findDispatchedRun(repo, jobId);
  if (!run) {
    throw new Error(
      `Workflow dispatched for release ${releaseTag}, but could not locate run ID within 45s. Check GitHub Actions in ${repo} manually.`,
    );
  }

  const runId = String(run.databaseId);
  const statePath = saveRunState(runId, {
    runId,
    jobId,
    episodeId,
    repo,
    releaseTag,
    sourceSha,
    dispatchRef,
    smokeTest,
    videoOnly,
    fps,
    crf,
    frames: frames || null,
    runUrl: run.url,
    bundlePath: bundle.zipPath,
    submittedAt: new Date().toISOString(),
  });

  console.log("");
  console.log(`Cloud render submitted successfully!`);
  console.log(`  Run ID      : ${runId}`);
  console.log(`  Run URL     : ${run.url}`);
  console.log(`  Release Tag : ${releaseTag}`);
  console.log(`  Local State : ${path.relative(process.cwd(), statePath)}`);
  console.log("");
  console.log("Next commands:");
  console.log(`  npm run cloud:status -- --run ${runId}`);
  console.log(`  npm run cloud:download -- --run ${runId}`);
  console.log(`  npm run cloud:cleanup -- --run ${runId}`);

  if (watch) {
    console.log("");
    console.log(`Watching run ${runId} until completion...`);
    const watchStart = Date.now();
    runGh(["run", "watch", runId, "--repo", repo, "--exit-status"], {
      inherit: true,
    });
    const elapsed = Math.round((Date.now() - watchStart) / 1000);
    console.log(
      `Run ${runId} completed in ${formatDuration(elapsed)}. Download outputs with: npm run cloud:download -- --run ${runId}`,
    );
  }
} catch (err) {
  console.error(
    `[cloud:submit] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  console.error(
    "[cloud:submit] Cloud rendering failed. Not falling back to local rendering.",
  );
  process.exit(1);
}
