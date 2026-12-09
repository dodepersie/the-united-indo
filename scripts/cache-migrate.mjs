import cp from "child_process";
import fs from "fs";
import path from "path";
import {
  PROJECT_ROOT,
  findBundledBinary,
  parseCliArgs,
  probeMediaInfo,
  validateEpisode,
} from "./lib/episode-utils.mjs";
import { formatBytes, sha256File } from "./lib/cloud-utils.mjs";
import {
  INCREMENTAL_SCHEMA_VERSION,
  buildIncrementalPlan,
  saveRenderManifest,
  validateCachedSegment,
} from "./lib/incremental-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

function probeKeyframeFrameIndices(videoPath, fps) {
  const ffprobe = findBundledBinary("ffprobe");
  const res = cp.spawnSync(
    ffprobe,
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-skip_frame",
      "nokey",
      "-show_entries",
      "frame=best_effort_timestamp_time,pts_time",
      "-of",
      "json",
      videoPath,
    ],
    { cwd: PROJECT_ROOT, encoding: "utf8" },
  );
  if (res.status !== 0 || !res.stdout) return null;
  try {
    const parsed = JSON.parse(res.stdout);
    const frames = Array.isArray(parsed.frames) ? parsed.frames : [];
    return new Set(
      frames
        .map((f) => Number(f.best_effort_timestamp_time ?? f.pts_time))
        .filter((t) => Number.isFinite(t))
        .map((t) => Math.round(t * fps)),
    );
  } catch {
    return null;
  }
}

try {
  const validation = validateEpisode(flags.id, {
    mode: "video",
    requireNarration: false,
  });
  if (!validation.ok) {
    console.error(`[cache:migrate] Episode validation failed:`);
    for (const e of validation.errors) console.error(`  [ERR] ${e}`);
    process.exit(1);
  }

  const episodeId = validation.paths.id;
  const videoPath = path.join(validation.paths.outDir, "video.mp4");
  if (!fs.existsSync(videoPath)) {
    throw new Error(
      `No existing completed video found at ${videoPath}. Run \`npm run episode:render -- --id ${episodeId} --render-mode=FULL\` to create a baseline segmented cache.`,
    );
  }

  const fps = Number(validation.episode.fps || 120);
  const crf = typeof flags.crf === "string" && flags.crf.trim() ? flags.crf.trim() : "17";
  const plan = buildIncrementalPlan({
    episodeId,
    config: validation.episode,
    audioDurationSeconds: validation.audioDurationSeconds,
    fps,
    crf,
  });

  console.log(`Inspecting existing video for cache migration: ${videoPath}`);
  const info = probeMediaInfo(videoPath);
  const vStream = info?.streams?.find((s) => s.codec_type === "video");
  if (!vStream) {
    throw new Error("Could not probe video stream from existing video.mp4 (ffprobe unavailable or invalid video).");
  }

  const actualFpsParts = String(vStream.r_frame_rate || "").split("/").map(Number);
  const actualFps =
    actualFpsParts.length === 2 && actualFpsParts[1] > 0
      ? actualFpsParts[0] / actualFpsParts[1]
      : Number(vStream.r_frame_rate);
  const actualFrames = Number(vStream.nb_frames);

  console.log(
    `  Video spec  : ${vStream.width}x${vStream.height} @ ${actualFps} FPS (${vStream.codec_name}/${vStream.pix_fmt}), frames=${actualFrames || "?"}`,
  );
  console.log(
    `  Target spec : 1080x1920 @ ${fps} FPS (h264/yuv420p), frames=${plan.totalDurationInFrames}, segments=${plan.segments.length}`,
  );

  const blockers = [];
  if (vStream.codec_name !== "h264" || vStream.pix_fmt !== "yuv420p") {
    blockers.push(`Incompatible codec/pix_fmt (${vStream.codec_name}/${vStream.pix_fmt}).`);
  }
  if (vStream.width !== 1080 || vStream.height !== 1920) {
    blockers.push(`Incompatible resolution (${vStream.width}x${vStream.height}).`);
  }
  if (Math.abs(actualFps - fps) > 0.05) {
    blockers.push(`FPS mismatch (video is ${actualFps}, episode expects ${fps}).`);
  }
  if (
    Number.isFinite(actualFrames) &&
    actualFrames > 0 &&
    Math.abs(actualFrames - plan.totalDurationInFrames) > 2
  ) {
    blockers.push(
      `Frame count mismatch (video has ${actualFrames}, current episode config expects ${plan.totalDurationInFrames}).`,
    );
  }

  const keyframeIndices = probeKeyframeFrameIndices(videoPath, fps);
  if (!keyframeIndices) {
    blockers.push("Could not inspect keyframe positions via ffprobe.");
  } else {
    const missingBoundaries = plan.segments
      .filter((s) => s.startFrame > 0 && !keyframeIndices.has(s.startFrame))
      .map((s) => `${s.id}@f${s.startFrame}`);
    if (missingBoundaries.length > 0) {
      blockers.push(
        `Non-keyframe segment boundaries detected (${missingBoundaries.slice(0, 6).join(", ")}${missingBoundaries.length > 6 ? "..." : ""}). Lossless cutting without re-encoding would create inaccurate cuts.`,
      );
    }
  }

  if (blockers.length > 0) {
    console.log("");
    console.log("Safe lossless migration is NOT possible for this existing video:");
    for (const b of blockers) {
      console.log(`  - ${b}`);
    }
    console.log("");
    console.log("Original video was preserved untouched.");
    console.log(
      `Action required: run ONE baseline segmented render to populate .render-cache/${episodeId}/:`,
    );
    console.log(
      `  npm run episode:render -- --id ${episodeId} --render-mode=FULL`,
    );
    process.exit(0);
  }

  // Keyframes align cleanly on every segment boundary -> lossless stream-copy extraction!
  const ffmpeg = findBundledBinary("ffmpeg");
  fs.mkdirSync(plan.cachePaths.segmentsDir, { recursive: true });
  fs.mkdirSync(plan.cachePaths.audioDir, { recursive: true });

  const manifestSegments = [];
  for (const seg of plan.segments) {
    const startSec = (seg.startFrame / fps).toFixed(6);
    const durSec = (seg.frameCount / fps).toFixed(6);
    const res = cp.spawnSync(
      ffmpeg,
      [
        "-y",
        "-ss",
        startSec,
        "-i",
        videoPath,
        "-t",
        durSec,
        "-c:v",
        "copy",
        "-an",
        seg.filePath,
      ],
      { cwd: PROJECT_ROOT, encoding: "utf8" },
    );
    if (res.status !== 0) {
      throw new Error(`FFmpeg segment extraction failed for ${seg.id}: ${res.stderr}`);
    }
    const segSha = sha256File(seg.filePath);
    const check = validateCachedSegment(seg.filePath, {
      fileSha256: segSha,
      frameCount: seg.frameCount,
    });
    if (!check.ok) {
      throw new Error(`Extracted segment ${seg.id} failed validation: ${check.reason}`);
    }
    manifestSegments.push({
      id: seg.id,
      label: seg.label,
      startFrame: seg.startFrame,
      endFrame: seg.endFrame,
      frameCount: seg.frameCount,
      cacheKey: seg.cacheKey,
      file: seg.fileRel,
      fileSha256: segSha,
      sizeBytes: fs.statSync(seg.filePath).size,
    });
  }

  let manifestAudio = null;
  if (plan.audio.hasAudio) {
    const aRes = cp.spawnSync(
      ffmpeg,
      [
        "-y",
        "-i",
        videoPath,
        "-vn",
        "-acodec",
        "pcm_s16le",
        "-ar",
        "48000",
        plan.audio.filePath,
      ],
      { cwd: PROJECT_ROOT, encoding: "utf8" },
    );
    if (aRes.status === 0 && fs.existsSync(plan.audio.filePath)) {
      manifestAudio = {
        cacheKey: plan.audio.cacheKey,
        file: plan.audio.fileRel,
        fileSha256: sha256File(plan.audio.filePath),
        sizeBytes: fs.statSync(plan.audio.filePath).size,
      };
    }
  }

  const manifest = {
    schemaVersion: INCREMENTAL_SCHEMA_VERSION,
    episodeId,
    updatedAt: new Date().toISOString(),
    migratedFrom: "out/" + episodeId + "/video.mp4",
    compositionId: "FootballShort",
    fps,
    crf: String(crf),
    totalDurationInFrames: plan.totalDurationInFrames,
    globalHash: plan.globalHash,
    segments: manifestSegments,
    audio: manifestAudio,
    poster: null,
  };
  const manifestPath = saveRenderManifest(episodeId, manifest);
  const totalBytes = manifestSegments.reduce((s, x) => s + x.sizeBytes, 0);
  console.log(
    `Migrated ${manifestSegments.length} lossless segment(s) (${formatBytes(totalBytes)}) into ${manifestPath}. Original video preserved.`,
  );
} catch (err) {
  console.error(
    `[cache:migrate] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
