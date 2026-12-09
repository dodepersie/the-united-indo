import { parseCliArgs } from "./lib/episode-utils.mjs";
import {
  ensureGhAuthenticated,
  formatDuration,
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

  if (flags.watch) {
    console.log(`Watching GitHub Actions run ${runId} (${repo})...`);
    runGh(["run", "watch", runId, "--repo", repo], { inherit: true });
  }

  const run = runGhJson([
    "run",
    "view",
    runId,
    "--repo",
    repo,
    "--json",
    "databaseId,displayTitle,status,conclusion,url,createdAt,startedAt,updatedAt,headSha,jobs",
  ]);

  const startMs = run.startedAt ? Date.parse(run.startedAt) : Date.parse(run.createdAt);
  const endMs =
    run.status === "completed" && run.updatedAt
      ? Date.parse(run.updatedAt)
      : Date.now();
  const elapsedSec =
    Number.isFinite(startMs) && Number.isFinite(endMs)
      ? Math.max(0, Math.round((endMs - startMs) / 1000))
      : 0;

  console.log(`Cloud Render Status — Run ${runId}`);
  console.log(`  Repository  : ${repo}`);
  console.log(`  Title       : ${run.displayTitle}`);
  if (state?.episodeId) {
    console.log(`  Episode ID  : ${state.episodeId}${state.smokeTest ? " (smoke-5s)" : " (full)"}`);
  }
  if (state?.releaseTag) {
    console.log(`  Release Tag : ${state.releaseTag}`);
  }
  console.log(`  Status      : ${run.status}`);
  console.log(`  Conclusion  : ${run.conclusion ?? "(in progress)"}`);
  console.log(`  Elapsed     : ${formatDuration(elapsedSec)} (${elapsedSec}s)`);
  console.log(`  URL         : ${run.url}`);

  if (Array.isArray(run.jobs) && run.jobs.length > 0) {
    console.log("  Jobs:");
    for (const job of run.jobs) {
      const jStart = job.startedAt ? Date.parse(job.startedAt) : null;
      const jEnd = job.completedAt ? Date.parse(job.completedAt) : Date.now();
      const jSec =
        jStart && Number.isFinite(jEnd)
          ? Math.max(0, Math.round((jEnd - jStart) / 1000))
          : 0;
      const runnerInfo = job.runnerName || "pending-runner";
      console.log(
        `    - ${job.name}: ${job.status}/${job.conclusion ?? "running"} | runner: ${runnerInfo} | duration: ${formatDuration(jSec)}`,
      );
    }
  }

  if (run.status === "completed" && run.conclusion === "success") {
    console.log("");
    console.log("Ready to download outputs:");
    console.log(`  npm run cloud:download -- --run ${runId}`);
  } else if (run.status === "completed" && run.conclusion !== "success") {
    process.exitCode = 1;
  }
} catch (err) {
  console.error(
    `[cloud:status] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
