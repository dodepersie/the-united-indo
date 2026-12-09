import fs from "fs";
import path from "path";
import { parseCliArgs, validateEpisode } from "./lib/episode-utils.mjs";
import { formatBytes } from "./lib/cloud-utils.mjs";
import { buildIncrementalPlan } from "./lib/incremental-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

function dirSizeBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSizeBytes(abs);
    else if (entry.isFile()) total += fs.statSync(abs).size;
  }
  return total;
}

try {
  const validation = validateEpisode(flags.id, {
    mode: "video",
    requireNarration: false,
  });
  if (!validation.ok) {
    console.error(`[cache:plan] Validation failed:`);
    for (const e of validation.errors) console.error(`  [ERR] ${e}`);
    process.exit(1);
  }

  const fps =
    flags.fps !== undefined
      ? Number(flags.fps)
      : Number(validation.episode.fps || 120);
  const crf =
    typeof flags.crf === "string" && flags.crf.trim() ? flags.crf.trim() : "17";

  const plan = buildIncrementalPlan({
    episodeId: validation.paths.id,
    config: validation.episode,
    audioDurationSeconds: validation.audioDurationSeconds,
    fps,
    crf,
  });

  const cacheBytes = dirSizeBytes(plan.cachePaths.cacheDir);

  if (flags.json) {
    console.log(
      JSON.stringify(
        {
          episodeId: plan.episodeId,
          fps: plan.fps,
          totalDurationInFrames: plan.totalDurationInFrames,
          previousManifestValid: plan.previousManifestValid,
          reusedSegments: plan.reusedSegments.length,
          segmentsToRender: plan.segmentsToRender.length,
          savedFrames: plan.savedFrames,
          savedPercent: plan.savedPercent,
          audioCacheHit: plan.audio.cacheHit,
          posterCacheHit: plan.poster.cacheHit,
          cacheSizeBytes: cacheBytes,
          segments: plan.segments.map((s) => ({
            id: s.id,
            label: s.label,
            startFrame: s.startFrame,
            endFrame: s.endFrame,
            frameCount: s.frameCount,
            cacheHit: s.cacheHit,
            invalidationReason: s.invalidationReason,
          })),
        },
        null,
        2,
      ),
    );
    process.exit(0);
  }

  console.log(`Incremental Cache Plan: ${plan.episodeId}`);
  console.log(`  Manifest      : ${plan.previousManifestValid ? "VALID" : plan.previousManifestExists ? `INVALID (${plan.previousManifestError})` : "NONE"}`);
  console.log(`  Cache Storage : ${formatBytes(cacheBytes)} (${plan.cachePaths.cacheDir})`);
  console.log(`  Timeline      : ${plan.totalDurationInFrames} frames @ ${plan.fps} FPS (${plan.segments.length} segments)`);
  console.log(`  Reuse / Render: ${plan.reusedSegments.length} reused, ${plan.segmentsToRender.length} to render`);
  console.log(`  Frame Savings : ${plan.savedFrames}/${plan.totalDurationInFrames} (${plan.savedPercent}%)`);
  console.log(`  Master Audio  : ${!plan.audio.hasAudio ? "none" : plan.audio.cacheHit ? "CACHE HIT" : "RENDER NEEDED"}`);
  console.log(`  4:5 Poster    : ${plan.poster.cacheHit ? "CACHE HIT" : "RENDER NEEDED"}`);
  console.log("  Segments:");
  for (const s of plan.segments) {
    console.log(
      `    - ${s.id} [${s.cacheHit ? "REUSE " : "RENDER"}] f${s.startFrame}-${s.endFrame} (${s.frameCount}f, ${s.startSec}s-${s.endSec}s) | ${s.label}${s.invalidationReason ? ` | ${s.invalidationReason}` : ""}`,
    );
  }
} catch (err) {
  console.error(
    `[cache:plan] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
