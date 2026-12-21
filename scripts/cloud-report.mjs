import fs from "fs";
import path from "path";
import {
  getEpisodePaths,
  parseCliArgs,
  probeMediaInfo,
} from "./lib/episode-utils.mjs";
import {
  formatBytes,
  formatDuration,
  readPngDimensions,
} from "./lib/cloud-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

try {
  const paths = getEpisodePaths(flags.id);
  const outDir = paths.outDir;
  const videoPath = path.join(outDir, "video.mp4");
  const posterPath = path.join(outDir, "poster.png");
  const poster9x16Path = path.join(outDir, "poster-9x16.png");
  const srtPath = path.join(outDir, "captions.srt");
  const creditsPath = path.join(outDir, "credits.txt");

  if (!fs.existsSync(videoPath)) {
    throw new Error(`Rendered video not found: ${videoPath}`);
  }

  const videoOnly = process.env.VIDEO_ONLY === "true";
  const smokeTest = process.env.SMOKE_TEST === "true";
  const elapsedSec = Number(process.env.RENDER_ELAPSED_SEC || 0);

  if (!videoOnly && !fs.existsSync(posterPath)) {
    throw new Error(
      `Expected automatic 4:5 poster not found: ${posterPath} (video_only=false)`,
    );
  }

  const videoInfo = probeMediaInfo(videoPath);
  const videoStream = videoInfo?.streams?.find((s) => s.codec_type === "video");
  const audioStream = videoInfo?.streams?.find((s) => s.codec_type === "audio");
  const videoSize = fs.statSync(videoPath).size;

  const posterDims = fs.existsSync(posterPath)
    ? readPngDimensions(posterPath)
    : null;
  const posterSize = fs.existsSync(posterPath)
    ? fs.statSync(posterPath).size
    : null;
  const poster9x16Dims = fs.existsSync(poster9x16Path)
    ? readPngDimensions(poster9x16Path)
    : null;
  const poster9x16Size = fs.existsSync(poster9x16Path)
    ? fs.statSync(poster9x16Path).size
    : null;

  if (!videoOnly && posterDims && (posterDims.width !== 1080 || posterDims.height !== 1350)) {
    throw new Error(
      `Poster dimensions mismatch: expected 1080x1350, got ${posterDims.width}x${posterDims.height}`,
    );
  }
  if (!videoOnly && poster9x16Dims && (poster9x16Dims.width !== 1080 || poster9x16Dims.height !== 1920)) {
    throw new Error(
      `Poster 9:16 dimensions mismatch: expected 1080x1920, got ${poster9x16Dims.width}x${poster9x16Dims.height}`,
    );
  }

  const report = {
    schemaVersion: "1.0.0",
    episodeId: paths.id,
    jobId: process.env.JOB_ID || null,
    runId: process.env.GITHUB_RUN_ID_VAL || null,
    sourceSha: process.env.GITHUB_SHA_VAL || null,
    releaseTag: process.env.RELEASE_TAG || null,
    mode: smokeTest ? "smoke-5s" : "full",
    videoOnly,
    render: {
      startedAt: process.env.RENDER_START_ISO || null,
      finishedAt: process.env.RENDER_END_ISO || null,
      elapsedSeconds: elapsedSec,
      elapsedFormatted: formatDuration(elapsedSec),
      requestedFps: Number(process.env.FPS_INPUT || 120),
      requestedCrf: Number(process.env.CRF_INPUT || 17),
    },
    runner: {
      os: process.env.RUNNER_OS_NAME || process.platform,
      arch: process.env.RUNNER_ARCH_NAME || process.arch,
      name: process.env.RUNNER_NAME_LABEL || "local",
    },
    outputs: {
      video: {
        file: "video.mp4",
        sizeBytes: videoSize,
        width: videoStream?.width ?? null,
        height: videoStream?.height ?? null,
        fps: videoStream?.r_frame_rate ?? null,
        codec: videoStream?.codec_name ?? null,
        pixFmt: videoStream?.pix_fmt ?? null,
        audioCodec: audioStream?.codec_name ?? null,
        durationSeconds: videoInfo?.format?.duration
          ? Number(Number(videoInfo.format.duration).toFixed(3))
          : null,
      },
      poster: fs.existsSync(posterPath)
        ? {
            file: "poster.png",
            sizeBytes: posterSize,
            width: posterDims?.width ?? null,
            height: posterDims?.height ?? null,
          }
        : null,
      poster9x16: fs.existsSync(poster9x16Path)
        ? {
            file: "poster-9x16.png",
            sizeBytes: poster9x16Size,
            width: poster9x16Dims?.width ?? null,
            height: poster9x16Dims?.height ?? null,
          }
        : null,
      captionsSrt: fs.existsSync(srtPath),
      creditsTxt: fs.existsSync(creditsPath),
    },
  };

  const reportPath = path.join(outDir, "render-report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");

  console.log("=== Cloud Render Report ===");
  console.log(`  Episode  : ${report.episodeId} (${report.mode})`);
  console.log(
    `  Runner   : ${report.runner.os}/${report.runner.arch} (${report.runner.name})`,
  );
  console.log(
    `  Duration : ${report.render.elapsedFormatted} (${report.render.elapsedSeconds}s)`,
  );
  console.log(
    `  Video    : ${report.outputs.video.width}x${report.outputs.video.height} @ ${report.outputs.video.fps} (${report.outputs.video.codec}/${report.outputs.video.pixFmt}), ${report.outputs.video.durationSeconds}s, ${formatBytes(videoSize)}`,
  );
  if (report.outputs.poster) {
    console.log(
      `  Poster   : ${report.outputs.poster.width}x${report.outputs.poster.height} PNG, ${formatBytes(posterSize)}`,
    );
  } else {
    console.log("  Poster   : skipped (--video-only)");
  }
  if (report.outputs.poster9x16) {
    console.log(
      `  Cover9:16: ${report.outputs.poster9x16.width}x${report.outputs.poster9x16.height} PNG, ${formatBytes(poster9x16Size)}`,
    );
  }

  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    const md = [
      `## The United Indo — Cloud Render Report`,
      ``,
      `| Field | Value |`,
      `| --- | --- |`,
      `| Episode ID | \`${report.episodeId}\` |`,
      `| Mode | \`${report.mode}\` |`,
      `| Source SHA | \`${report.sourceSha || "n/a"}\` |`,
      `| Runner | \`${report.runner.os} (${report.runner.arch})\` — \`${report.runner.name}\` |`,
      `| Render Duration | **${report.render.elapsedFormatted}** (${report.render.elapsedSeconds}s) |`,
      `| Video | \`${report.outputs.video.width}x${report.outputs.video.height}\`, \`${report.outputs.video.fps}\` FPS, \`${report.outputs.video.codec}/${report.outputs.video.pixFmt}\`, ${report.outputs.video.durationSeconds}s (${formatBytes(videoSize)}) |`,
      `| 4:5 Poster | ${report.outputs.poster ? `\`${report.outputs.poster.width}x${report.outputs.poster.height}\` PNG (${formatBytes(posterSize)})` : "Skipped (`video_only=true`)"} |`,
      `| Captions / Credits | SRT: ${report.outputs.captionsSrt ? "yes" : "no"} · Credits: ${report.outputs.creditsTxt ? "yes" : "no"} |`,
      ``,
    ].join("\n");
    fs.appendFileSync(summaryPath, md, "utf8");
  }
} catch (err) {
  console.error(
    `[cloud:report] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
