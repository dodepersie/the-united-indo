import fs from "fs";
import path from "path";
import { parseCliArgs, resolveWithin } from "./lib/episode-utils.mjs";
import {
  CLOUD_DOWNLOADS_DIR,
  CLOUD_RUNS_DIR,
  ensureGhAuthenticated,
  getRunStatePath,
  loadRunState,
  resolveRepo,
  runGh,
  runGhJson,
} from "./lib/cloud-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

try {
  const runId = flags.run ? String(flags.run).trim() : "";
  if (!/^[0-9]+$/.test(runId)) {
    throw new Error("Missing or invalid --run <run_id> (expected numeric GitHub Actions run ID).");
  }

  ensureGhAuthenticated();
  const state = loadRunState(runId);
  const repo = resolveRepo(flags.repo || state?.repo);
  const releaseTag =
    (typeof flags.tag === "string" && flags.tag.trim()) || state?.releaseTag || null;

  console.log(`Cleaning up cloud render resources for run ${runId} (${repo})...`);

  // 1. Delete temporary private GitHub Release + tag
  if (releaseTag) {
    const delRelease = runGh(
      ["release", "delete", releaseTag, "--repo", repo, "--yes", "--cleanup-tag"],
      { allowFailure: true },
    );
    if (delRelease.ok) {
      console.log(`  [OK] Deleted temporary GitHub Release & tag: ${releaseTag}`);
    } else {
      console.warn(
        `  [WARN] Could not delete release "${releaseTag}" (may already be deleted): ${delRelease.stderr || delRelease.stdout}`,
      );
    }
  } else {
    console.warn(
      "  [WARN] No release tag found in local run state. Pass --tag <release_tag> if you need to delete a remote Release manually.",
    );
  }

  // 2. Delete GitHub Actions Artifacts for this run
  try {
    const artifactsResp = runGhJson([
      "api",
      `repos/${repo}/actions/runs/${runId}/artifacts`,
    ]);
    const artifacts = Array.isArray(artifactsResp?.artifacts)
      ? artifactsResp.artifacts
      : [];
    if (artifacts.length === 0) {
      console.log("  [OK] No remaining GitHub Actions artifacts for this run.");
    } else {
      for (const art of artifacts) {
        if (art.expired) continue;
        const delArt = runGh(
          ["api", "-X", "DELETE", `repos/${repo}/actions/artifacts/${art.id}`],
          { allowFailure: true },
        );
        if (delArt.ok) {
          console.log(`  [OK] Deleted GitHub Actions artifact: ${art.name} (id: ${art.id})`);
        } else {
          console.warn(
            `  [WARN] Could not delete artifact ${art.name}: ${delArt.stderr || delArt.stdout}`,
          );
        }
      }
    }
  } catch (err) {
    console.warn(
      `  [WARN] Could not query/delete Actions artifacts: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  // 3. Remove local temporary bundle and download staging files in .cloud/
  if (state?.bundlePath && fs.existsSync(state.bundlePath)) {
    const jobDir = path.dirname(state.bundlePath);
    fs.rmSync(jobDir, { recursive: true, force: true });
    console.log(`  [OK] Removed local temporary bundle directory: ${jobDir}`);
  }

  const downloadDir = resolveWithin(CLOUD_DOWNLOADS_DIR, `run-${runId}`);
  if (fs.existsSync(downloadDir)) {
    fs.rmSync(downloadDir, { recursive: true, force: true });
    console.log(`  [OK] Removed local temporary download staging: ${downloadDir}`);
  }

  const statePath = getRunStatePath(runId);
  if (fs.existsSync(statePath)) {
    fs.unlinkSync(statePath);
    console.log(`  [OK] Removed local run state file: ${statePath}`);
  }

  // Clean empty .cloud/runs dir only if empty
  if (fs.existsSync(CLOUD_RUNS_DIR) && fs.readdirSync(CLOUD_RUNS_DIR).length === 0) {
    fs.rmdirSync(CLOUD_RUNS_DIR);
  }

  console.log(`Cleanup complete for run ${runId}.`);
} catch (err) {
  console.error(
    `[cloud:cleanup] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
