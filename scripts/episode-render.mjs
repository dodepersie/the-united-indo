import cp from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import {
  parseCliArgs,
  resolveOutputTarget,
  resolveWithin,
  runRemotionCli,
  validateEpisode,
  writeCreditsFromEpisode,
  writeSrtFromCaptions,
} from "./lib/episode-utils.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rawArgs = process.argv.slice(2);
const { flags } = parseCliArgs(rawArgs);
const renderMode = String(
  flags.mode ?? process.env.RENDER_MODE ?? "local",
)
  .trim()
  .toLowerCase();

if (renderMode !== "local" && renderMode !== "github") {
  console.error(
    `[episode:render] Invalid --mode "${renderMode}". Supported modes: local (default), github.`,
  );
  process.exit(1);
}

if (renderMode === "github") {
  const cloudSubmitScript = path.join(__dirname, "cloud-submit.mjs");
  const res = cp.spawnSync(process.execPath, [cloudSubmitScript, ...rawArgs], {
    stdio: "inherit",
  });
  process.exit(res.status ?? 1);
}

let tempPropsPath = null;

try {
  const validation = validateEpisode(flags.id, {
    mode: "video",
    requireNarration: Boolean(flags["require-narration"]),
  });

  if (!validation.ok) {
    console.error(
      `[episode:render] Validation failed for "${validation.paths?.id ?? flags.id}":`,
    );
    for (const err of validation.errors) {
      console.error(`  [ERR] ${err}`);
    }
    process.exit(1);
  }

  for (const warn of validation.warnings) {
    console.warn(`[WARN] ${warn}`);
  }

  const compositionId =
    typeof flags.composition === "string" && flags.composition.trim()
      ? flags.composition.trim()
      : "FootballShort";

  const videoOnly = Boolean(flags["video-only"] || flags["no-poster"]);
  const posterCompositionId =
    typeof flags["poster-composition"] === "string" &&
    flags["poster-composition"].trim()
      ? flags["poster-composition"].trim()
      : "InstagramPoster";
  const posterFilename =
    typeof flags["poster-filename"] === "string" &&
    flags["poster-filename"].trim()
      ? flags["poster-filename"].trim()
      : "poster.png";

  const crf =
    typeof flags.crf === "string" && flags.crf.trim() ? flags.crf.trim() : "17";

  const configToRender = { ...validation.episode };
  if (flags.fps !== undefined) {
    const parsedFps = Number(flags.fps);
    if (!Number.isFinite(parsedFps) || parsedFps <= 0) {
      throw new Error(`Invalid --fps value: ${flags.fps}`);
    }
    configToRender.fps = parsedFps;
  }

  const target = resolveOutputTarget(validation.paths.outDir, "video.mp4", {
    revision: typeof flags.revision === "string" ? flags.revision : undefined,
    overwrite: Boolean(flags.overwrite),
  });

  const propsPayload = {
    episodeId: validation.paths.id,
    config: configToRender,
    showSafeGuides: Boolean(flags["show-safe-guides"]),
    ...(validation.audioDurationSeconds !== null
      ? { audioDurationSeconds: validation.audioDurationSeconds }
      : {}),
  };

  tempPropsPath = path.join(
    os.tmpdir(),
    `the-united-indo-render-${validation.paths.id}-${Date.now()}.json`,
  );
  fs.writeFileSync(tempPropsPath, JSON.stringify(propsPayload), "utf8");

  const remotionArgs = [
    "render",
    compositionId,
    target.outputPath,
    `--props=${tempPropsPath}`,
    "--codec=h264",
    "--pixel-format=yuv420p",
    "--audio-codec=aac",
    "--image-format=png",
    `--crf=${crf}`,
  ];

  if (typeof flags.frames === "string" && flags.frames.trim()) {
    remotionArgs.push(`--frames=${flags.frames.trim()}`);
  }
  if (typeof flags.concurrency === "string" && flags.concurrency.trim()) {
    remotionArgs.push(`--concurrency=${flags.concurrency.trim()}`);
  }

  console.log(`Rendering episode "${validation.paths.id}"`);
  console.log(`  Composition : ${compositionId}`);
  console.log(`  FPS         : ${configToRender.fps}`);
  console.log(
    `  Output      : ${target.outputPath}${target.isRevision ? ` (revision: ${target.revisionLabel})` : ""}`,
  );
  console.log(
    `  Auto-Poster : ${videoOnly ? "disabled (--video-only)" : `${posterCompositionId} -> ${posterFilename}`}`,
  );
  if (flags.frames) {
    console.log(`  Frame range : ${flags.frames}`);
  }

  runRemotionCli(remotionArgs);

  let posterOutputPath = null;
  if (!videoOnly) {
    const candidatePosterPath = resolveWithin(target.outputDir, posterFilename);
    let posterTarget = {
      outputDir: target.outputDir,
      outputPath: candidatePosterPath,
      isRevision: target.isRevision,
      revisionLabel: target.revisionLabel,
    };

    if (fs.existsSync(candidatePosterPath) && !flags.overwrite) {
      posterTarget = resolveOutputTarget(
        validation.paths.outDir,
        posterFilename,
        { overwrite: false },
      );
    }

    const posterArgs = [
      "still",
      posterCompositionId,
      posterTarget.outputPath,
      `--props=${tempPropsPath}`,
      "--image-format=png",
    ];

    console.log(`Rendering paired 4:5 poster for "${validation.paths.id}"`);
    console.log(`  Composition : ${posterCompositionId}`);
    console.log(
      `  Output      : ${posterTarget.outputPath}${posterTarget.isRevision ? ` (revision: ${posterTarget.revisionLabel})` : ""}`,
    );

    runRemotionCli(posterArgs);
    posterOutputPath = posterTarget.outputPath;
  }

  const srtPath = path.join(target.outputDir, "captions.srt");
  if (writeSrtFromCaptions(configToRender.captions, srtPath)) {
    console.log(`  Exported    : ${srtPath}`);
  }

  const creditsPath = path.join(target.outputDir, "credits.txt");
  writeCreditsFromEpisode(
    validation.paths.id,
    validation.sources,
    validation.manifest,
    creditsPath,
  );
  console.log(`  Exported    : ${creditsPath}`);
  console.log(`Render complete: ${target.outputPath}`);
  if (posterOutputPath) {
    console.log(`Poster complete: ${posterOutputPath}`);
  }
} catch (err) {
  console.error(
    `[episode:render] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
} finally {
  if (tempPropsPath && fs.existsSync(tempPropsPath)) {
    try {
      fs.unlinkSync(tempPropsPath);
    } catch {
      // ignore temp cleanup failure
    }
  }
}
