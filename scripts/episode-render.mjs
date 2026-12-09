import fs from "fs";
import os from "os";
import path from "path";
import {
  parseCliArgs,
  resolveOutputTarget,
  runRemotionCli,
  validateEpisode,
  writeCreditsFromEpisode,
  writeSrtFromCaptions,
} from "./lib/episode-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));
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
  if (flags.frames) {
    console.log(`  Frame range : ${flags.frames}`);
  }

  runRemotionCli(remotionArgs);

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
