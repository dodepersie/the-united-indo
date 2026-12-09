import fs from "fs";
import path from "path";
import {
  getEpisodePaths,
  parseCliArgs,
  resolveOutputTarget,
  resolveWithin,
} from "./lib/episode-utils.mjs";
import {
  CLOUD_DOWNLOADS_DIR,
  ensureGhAuthenticated,
  formatBytes,
  loadRunState,
  resolveRepo,
  runGh,
  runGhJson,
} from "./lib/cloud-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

function listFilesFlat(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesFlat(abs));
    } else if (entry.isFile()) {
      out.push(abs);
    }
  }
  return out;
}

try {
  const runId = flags.run ? String(flags.run).trim() : "";
  if (!/^[0-9]+$/.test(runId)) {
    throw new Error("Missing or invalid --run <run_id> (expected numeric GitHub Actions run ID).");
  }

  ensureGhAuthenticated();
  const state = loadRunState(runId);
  const repo = resolveRepo(flags.repo || state?.repo);

  const run = runGhJson([
    "run",
    "view",
    runId,
    "--repo",
    repo,
    "--json",
    "status,conclusion,url,displayTitle",
  ]);

  if (run.status !== "completed") {
    throw new Error(
      `Run ${runId} is still "${run.status}". Wait until completion or run \`npm run cloud:status -- --run ${runId} --watch\`.`,
    );
  }
  if (run.conclusion !== "success") {
    throw new Error(
      `Run ${runId} finished with conclusion "${run.conclusion}". Inspect logs at ${run.url}.`,
    );
  }

  const downloadDir = resolveWithin(CLOUD_DOWNLOADS_DIR, `run-${runId}`);
  fs.rmSync(downloadDir, { recursive: true, force: true });
  fs.mkdirSync(downloadDir, { recursive: true });

  console.log(`Downloading GitHub Actions artifacts for run ${runId} (${repo})...`);
  runGh(["run", "download", runId, "--repo", repo, "--dir", downloadDir], {
    inherit: true,
  });

  const downloadedFiles = listFilesFlat(downloadDir);
  if (downloadedFiles.length === 0) {
    throw new Error(`No artifact files were downloaded for run ${runId}.`);
  }

  // Locate render-report.json to determine episodeId reliably even on another PC
  const reportFile = downloadedFiles.find(
    (f) => path.basename(f) === "render-report.json",
  );
  const report = reportFile
    ? JSON.parse(fs.readFileSync(reportFile, "utf8"))
    : null;

  const episodeId =
    (typeof flags.id === "string" && flags.id.trim()) ||
    state?.episodeId ||
    report?.episodeId;

  if (!episodeId) {
    throw new Error(
      `Could not determine episodeId from local state or render-report.json. Pass --id <episode_id> explicitly.`,
    );
  }

  const epPaths = getEpisodePaths(episodeId);
  const primaryAnchor = downloadedFiles.find(
    (f) => path.basename(f) === "video.mp4",
  )
    ? "video.mp4"
    : path.basename(downloadedFiles[0]);

  const target = resolveOutputTarget(epPaths.outDir, primaryAnchor, {
    revision: typeof flags.revision === "string" ? flags.revision : undefined,
    overwrite: Boolean(flags.overwrite),
  });

  fs.mkdirSync(target.outputDir, { recursive: true });

  const copied = [];
  for (const srcFile of downloadedFiles) {
    const base = path.basename(srcFile);
    const dest = resolveWithin(target.outputDir, base);
    fs.copyFileSync(srcFile, dest);
    copied.push({
      file: base,
      dest,
      size: fs.statSync(dest).size,
    });
  }

  console.log("");
  console.log(
    `Downloaded outputs for episode "${episodeId}" into ${target.outputDir}${target.isRevision ? ` (revision: ${target.revisionLabel})` : ""}:`,
  );
  for (const item of copied) {
    console.log(`  - ${item.file} (${formatBytes(item.size)})`);
  }

  if (report) {
    console.log("");
    console.log("Cloud Render Usage Summary:");
    console.log(`  Mode            : ${report.mode}`);
    console.log(
      `  Runner          : ${report.runner?.os}/${report.runner?.arch} (${report.runner?.name})`,
    );
    console.log(
      `  Render Duration : ${report.render?.elapsedFormatted} (${report.render?.elapsedSeconds}s)`,
    );
    if (report.outputs?.video) {
      const v = report.outputs.video;
      console.log(
        `  Video           : ${v.width}x${v.height} @ ${v.fps} FPS (${v.codec}/${v.pixFmt}), ${v.durationSeconds}s`,
      );
    }
    if (report.outputs?.poster) {
      const p = report.outputs.poster;
      console.log(`  Poster          : ${p.width}x${p.height} PNG`);
    }
  }

  console.log("");
  console.log("Remember to clean up the temporary private Release and artifact:");
  console.log(`  npm run cloud:cleanup -- --run ${runId}`);
} catch (err) {
  console.error(
    `[cloud:download] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
