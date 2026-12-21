import cp from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import {
  parseCliArgs,
  probeMediaInfo,
  recordLatestRevision,
  resolveOutputTarget,
  resolveWithin,
  runRemotionCli,
  validateEpisode,
  writeCreditsFromEpisode,
  writeSrtFromCaptions,
} from "./lib/episode-utils.mjs";
import { formatBytes, sha256File } from "./lib/cloud-utils.mjs";
import {
  INCREMENTAL_SCHEMA_VERSION,
  SUPPORTED_RENDER_MODES,
  assembleSegmentsWithFfmpeg,
  buildIncrementalPlan,
  saveRenderManifest,
  validateCachedSegment,
} from "./lib/incremental-utils.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rawArgs = process.argv.slice(2);
const { flags } = parseCliArgs(rawArgs);

// 1. Execution backend: LOCAL (default) or GITHUB
const envBackend = String(process.env.EXECUTION_BACKEND ?? "").trim().toLowerCase();
const legacyEnvBackend =
  process.env.RENDER_MODE &&
  ["local", "github"].includes(String(process.env.RENDER_MODE).trim().toLowerCase())
    ? String(process.env.RENDER_MODE).trim().toLowerCase()
    : "";
const executionBackend = String(
  flags.backend ?? flags.mode ?? (envBackend || legacyEnvBackend || "local"),
)
  .trim()
  .toLowerCase();

if (executionBackend !== "local" && executionBackend !== "github") {
  console.error(
    `[episode:render] Invalid execution backend "${executionBackend}". Supported backends: local (default), github.`,
  );
  process.exit(1);
}

if (executionBackend === "github") {
  const cloudSubmitScript = path.join(__dirname, "cloud-submit.mjs");
  const res = cp.spawnSync(process.execPath, [cloudSubmitScript, ...rawArgs], {
    stdio: "inherit",
  });
  process.exit(res.status ?? 1);
}

// 2. Render mode: AUTO (default) | FULL | PARTIAL | PREVIEW | POSTER_ONLY
function resolveRenderMode(f) {
  if (f["poster-only"]) return "POSTER_ONLY";
  if (f.preview) return "PREVIEW";
  if (f.partial) return "PARTIAL";
  if (f.full) return "FULL";
  const raw = String(f["render-mode"] ?? "AUTO").trim().toUpperCase();
  if (!SUPPORTED_RENDER_MODES.includes(raw)) {
    throw new Error(
      `Invalid --render-mode "${raw}". Supported modes: ${SUPPORTED_RENDER_MODES.join(", ")}.`,
    );
  }
  return raw;
}

const tempFiles = [];
function writeTempProps(prefix, payload) {
  const p = path.join(os.tmpdir(), `the-united-indo-${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}.json`);
  fs.writeFileSync(p, JSON.stringify(payload), "utf8");
  tempFiles.push(p);
  return p;
}

try {
  const renderMode = resolveRenderMode(flags);
  const validation = validateEpisode(flags.id, {
    mode: renderMode === "POSTER_ONLY" ? "poster" : "video",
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

  const episodeId = validation.paths.id;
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
  const poster9x16CompositionId =
    typeof flags["poster-9x16-composition"] === "string" &&
    flags["poster-9x16-composition"].trim()
      ? flags["poster-9x16-composition"].trim()
      : "InstagramPoster9x16";
  const poster9x16Filename =
    typeof flags["poster-9x16-filename"] === "string" &&
    flags["poster-9x16-filename"].trim()
      ? flags["poster-9x16-filename"].trim()
      : posterFilename.replace(/\.png$/i, "") + "-9x16.png";
  const skip9x16Poster = Boolean(flags["4x5-only"] || flags["no-9x16"]);

  const crf =
    typeof flags.crf === "string" && flags.crf.trim() ? flags.crf.trim() : "17";
  const concurrency =
    typeof flags.concurrency === "string" && flags.concurrency.trim()
      ? flags.concurrency.trim()
      : null;

  const configToRender = { ...validation.episode };
  if (flags.fps !== undefined) {
    const parsedFps = Number(flags.fps);
    if (!Number.isFinite(parsedFps) || parsedFps <= 0) {
      throw new Error(`Invalid --fps value: ${flags.fps}`);
    }
    configToRender.fps = parsedFps;
  }

  const fps = Number(configToRender.fps || 120);
  const showSafeGuides = Boolean(flags["show-safe-guides"]);
  const preferredDurationSec =
    flags["segment-seconds"] !== undefined
      ? Math.max(2, Number(flags["segment-seconds"]) || 10)
      : 10;

  // Build incremental dependency plan
  const plan = buildIncrementalPlan({
    episodeId,
    config: configToRender,
    audioDurationSeconds: validation.audioDurationSeconds,
    fps,
    crf,
    compositionId,
    showSafeGuides,
    preferredDurationSec,
  });

  // Helper: render or reuse 4:5 poster + paired 9:16 blurred-extension thumbnail with change detection
  const ensurePoster = (outputDir, isRevision, revisionLabel) => {
    const candidatePosterPath = resolveWithin(outputDir, posterFilename);
    let posterTarget = {
      outputDir,
      outputPath: candidatePosterPath,
      isRevision,
      revisionLabel,
    };
    if (fs.existsSync(candidatePosterPath) && !flags.overwrite) {
      posterTarget = resolveOutputTarget(
        validation.paths.outDir,
        posterFilename,
        { overwrite: false },
      );
    }

    fs.mkdirSync(plan.cachePaths.posterDir, { recursive: true });
    let posterSha = plan.poster.fileSha256;
    let posterPropsPath = null;

    if (plan.poster.cacheHit && renderMode !== "FULL") {
      fs.copyFileSync(plan.poster.filePath, posterTarget.outputPath);
      console.log(
        `  Poster 4:5  : REUSED cached 4:5 PNG (${path.basename(plan.poster.filePath)}) -> ${posterTarget.outputPath}`,
      );
    } else {
      posterPropsPath = writeTempProps(`poster-${episodeId}`, {
        episodeId,
        config: configToRender,
        showSafeGuides,
      });
      const posterArgs = [
        "still",
        posterCompositionId,
        plan.poster.filePath,
        `--props=${posterPropsPath}`,
        "--image-format=png",
      ];
      console.log(`Rendering dedicated 4:5 poster for "${episodeId}"...`);
      runRemotionCli(posterArgs);
      posterSha = sha256File(plan.poster.filePath);
      fs.copyFileSync(plan.poster.filePath, posterTarget.outputPath);
      console.log(
        `  Poster 4:5  : RENDERED 4:5 PNG -> ${posterTarget.outputPath}`,
      );
    }

    let poster9x16OutputPath = null;
    let poster9x16CacheEntry = null;
    if (!skip9x16Poster) {
      poster9x16OutputPath = resolveWithin(
        posterTarget.outputDir,
        poster9x16Filename,
      );
      let poster9x16Sha = plan.poster9x16.fileSha256;
      if (plan.poster9x16.cacheHit && renderMode !== "FULL") {
        fs.copyFileSync(plan.poster9x16.filePath, poster9x16OutputPath);
        console.log(
          `  Poster 9:16 : REUSED cached 9:16 PNG (${path.basename(plan.poster9x16.filePath)}) -> ${poster9x16OutputPath}`,
        );
      } else {
        if (!posterPropsPath) {
          posterPropsPath = writeTempProps(`poster-${episodeId}`, {
            episodeId,
            config: configToRender,
            showSafeGuides,
          });
        }
        const poster9x16Args = [
          "still",
          poster9x16CompositionId,
          plan.poster9x16.filePath,
          `--props=${posterPropsPath}`,
          "--image-format=png",
        ];
        console.log(
          `Rendering paired 9:16 blurred-cover thumbnail for "${episodeId}"...`,
        );
        runRemotionCli(poster9x16Args);
        poster9x16Sha = sha256File(plan.poster9x16.filePath);
        fs.copyFileSync(plan.poster9x16.filePath, poster9x16OutputPath);
        console.log(
          `  Poster 9:16 : RENDERED 9:16 PNG -> ${poster9x16OutputPath}`,
        );
      }
      poster9x16CacheEntry = {
        cacheKey: plan.poster9x16.cacheKey,
        file: plan.poster9x16.fileRel,
        fileSha256: poster9x16Sha,
      };
    }

    return {
      outputPath: posterTarget.outputPath,
      output9x16Path: poster9x16OutputPath,
      cacheEntry: {
        cacheKey: plan.poster.cacheKey,
        file: plan.poster.fileRel,
        fileSha256: posterSha,
      },
      cacheEntry9x16: poster9x16CacheEntry,
    };
  };

  // =========================================================================
  // MODE: POSTER_ONLY
  // =========================================================================
  if (renderMode === "POSTER_ONLY") {
    const posterTarget = resolveOutputTarget(
      validation.paths.outDir,
      posterFilename,
      {
        revision: typeof flags.revision === "string" ? flags.revision : undefined,
        overwrite: Boolean(flags.overwrite),
      },
    );
    const posterRes = ensurePoster(
      posterTarget.outputDir,
      posterTarget.isRevision,
      posterTarget.revisionLabel,
    );
    const creditsPath = path.join(posterTarget.outputDir, "credits.txt");
    writeCreditsFromEpisode(
      episodeId,
      validation.sources,
      validation.manifest,
      creditsPath,
    );
    console.log(`Poster-only render complete: ${posterRes.outputPath}`);
    if (posterRes.output9x16Path) {
      console.log(`Poster 9:16 complete: ${posterRes.output9x16Path}`);
    }
    process.exit(0);
  }

  // =========================================================================
  // MODE: PREVIEW (30 FPS, 0.5x scale, revised/selected scenes only, never cached)
  // =========================================================================
  if (renderMode === "PREVIEW") {
    const previewFps = 30;
    const previewScale = 0.5;
    const targetSceneId =
      typeof flags.scene === "string" && flags.scene.trim()
        ? flags.scene.trim()
        : null;

    let previewSegments = [];
    if (targetSceneId) {
      previewSegments = plan.segments.filter((s) =>
        s.contributingSceneIds.includes(targetSceneId),
      );
      if (previewSegments.length === 0) {
        throw new Error(`Scene "${targetSceneId}" not found in episode "${episodeId}".`);
      }
    } else if (plan.segmentsToRender.length > 0 && plan.reusedSegments.length > 0) {
      previewSegments = plan.segmentsToRender;
    } else {
      previewSegments = [plan.segments[0]];
    }

    const startSec = previewSegments[0].startSec;
    const endSec = previewSegments[previewSegments.length - 1].endSec;
    const previewStartFrame = Math.max(0, Math.floor(startSec * previewFps));
    const previewEndFrame = Math.max(
      previewStartFrame,
      Math.ceil(endSec * previewFps) - 1,
    );

    const previewConfig = { ...configToRender, fps: previewFps };
    const previewPropsPath = writeTempProps(`preview-${episodeId}`, {
      episodeId,
      config: previewConfig,
      showSafeGuides,
      ...(validation.audioDurationSeconds !== null
        ? { audioDurationSeconds: validation.audioDurationSeconds }
        : {}),
    });

    const previewsDir = resolveWithin(validation.paths.outDir, "previews");
    fs.mkdirSync(previewsDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
    const label = targetSceneId || previewSegments[0].label || "revised";
    const previewOut = resolveWithin(
      previewsDir,
      `preview-${label}-${stamp}.mp4`,
    );

    console.log(`Rendering PREVIEW for "${episodeId}" (not written to 120 FPS render cache)`);
    console.log(`  Timing      : ${startSec}s -> ${endSec}s (frames ${previewStartFrame}-${previewEndFrame} @ ${previewFps} FPS, scale ${previewScale})`);
    console.log(`  Output      : ${previewOut}`);

    const previewArgs = [
      "render",
      compositionId,
      previewOut,
      `--props=${previewPropsPath}`,
      `--frames=${previewStartFrame}-${previewEndFrame}`,
      `--scale=${previewScale}`,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--audio-codec=aac",
      "--image-format=png",
      "--crf=20",
    ];
    if (concurrency) previewArgs.push(`--concurrency=${concurrency}`);
    runRemotionCli(previewArgs);
    console.log(`Preview render complete: ${previewOut}`);
    process.exit(0);
  }

  // =========================================================================
  // EXPLICIT --frames OVERRIDE (e.g., 5-second smoke test --frames=0-599)
  // =========================================================================
  if (typeof flags.frames === "string" && flags.frames.trim()) {
    const target = resolveOutputTarget(validation.paths.outDir, "video.mp4", {
      revision: typeof flags.revision === "string" ? flags.revision : undefined,
      overwrite: Boolean(flags.overwrite),
    });

    const propsPath = writeTempProps(`frames-${episodeId}`, {
      episodeId,
      config: configToRender,
      showSafeGuides,
      ...(validation.audioDurationSeconds !== null
        ? { audioDurationSeconds: validation.audioDurationSeconds }
        : {}),
    });

    const remotionArgs = [
      "render",
      compositionId,
      target.outputPath,
      `--props=${propsPath}`,
      `--frames=${flags.frames.trim()}`,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--audio-codec=aac",
      "--image-format=png",
      `--crf=${crf}`,
    ];
    if (concurrency) remotionArgs.push(`--concurrency=${concurrency}`);

    console.log(`Rendering frame range for episode "${episodeId}"`);
    console.log(`  Composition : ${compositionId}`);
    console.log(`  FPS         : ${fps}`);
    console.log(`  Frame range : ${flags.frames.trim()}`);
    console.log(
      `  Output      : ${target.outputPath}${target.isRevision ? ` (revision: ${target.revisionLabel})` : ""}`,
    );

    runRemotionCli(remotionArgs);

    let posterRes = null;
    if (!videoOnly) {
      posterRes = ensurePoster(
        target.outputDir,
        target.isRevision,
        target.revisionLabel,
      );
    }

    const srtPath = path.join(target.outputDir, "captions.srt");
    if (writeSrtFromCaptions(configToRender.captions, srtPath)) {
      console.log(`  Exported    : ${srtPath}`);
    }
    const creditsPath = path.join(target.outputDir, "credits.txt");
    writeCreditsFromEpisode(
      episodeId,
      validation.sources,
      validation.manifest,
      creditsPath,
    );
    console.log(`  Exported    : ${creditsPath}`);
    console.log(`Render complete: ${target.outputPath}`);
    if (posterRes?.outputPath) console.log(`Poster 4:5 complete: ${posterRes.outputPath}`);
    if (posterRes?.output9x16Path) console.log(`Poster 9:16 complete: ${posterRes.output9x16Path}`);
    process.exit(0);
  }

  // =========================================================================
  // INCREMENTAL / SEGMENTED RENDERING: AUTO | FULL | PARTIAL
  // =========================================================================
  const effectiveSegmentsToRender =
    renderMode === "FULL" ? plan.segments : plan.segmentsToRender;
  const effectiveReusedSegments =
    renderMode === "FULL" ? [] : plan.reusedSegments;
  const effectiveSavedFrames =
    renderMode === "FULL" ? 0 : plan.savedFrames;
  const effectiveSavedPercent =
    renderMode === "FULL"
      ? 0
      : Number(
          ((effectiveSavedFrames / Math.max(1, plan.totalDurationInFrames)) * 100).toFixed(1),
        );

  console.log(`Incremental Render Plan for "${episodeId}" [${renderMode}]`);
  console.log(`  Composition   : ${compositionId} (1080x1920 @ ${fps} FPS, PNG -> H.264 yuv420p CRF ${crf})`);
  console.log(`  Total frames  : ${plan.totalDurationInFrames} across ${plan.segments.length} segment(s)`);
  console.log(`  Reused segs   : ${effectiveReusedSegments.length}/${plan.segments.length}`);
  console.log(`  To render     : ${effectiveSegmentsToRender.length}/${plan.segments.length}`);
  console.log(`  Frame savings : ${effectiveSavedFrames}/${plan.totalDurationInFrames} frames (${effectiveSavedPercent}%)`);
  console.log(`  Master audio  : ${!plan.audio.hasAudio ? "none" : plan.audio.cacheHit && renderMode !== "FULL" ? "REUSE cached WAV" : "RENDER continuous WAV"}`);
  console.log(`  4:5 Poster    : ${videoOnly ? "skipped (--video-only)" : plan.poster.cacheHit && renderMode !== "FULL" ? "REUSE cached PNG" : "RENDER dedicated 4:5 PNG"}`);

  for (const seg of plan.segments) {
    const reuse = renderMode !== "FULL" && seg.cacheHit;
    const status = reuse ? "REUSE" : "RENDER";
    const reason = reuse ? "cache hit" : seg.invalidationReason || "full render requested";
    console.log(
      `    - ${seg.id} [${status}] frames ${seg.startFrame}-${seg.endFrame} (${seg.frameCount}f, ${seg.startSec}s-${seg.endSec}s) | ${seg.label} | ${reason}`,
    );
  }

  if (flags["plan-only"]) {
    console.log("Plan-only mode complete (no rendering performed).");
    process.exit(0);
  }

  // Strict non-fallback guardrails: never silently fall back to a full render when cache is missing/unsafe
  const primaryVideoExists = fs.existsSync(
    path.join(validation.paths.outDir, "video.mp4"),
  );

  if (renderMode === "PARTIAL") {
    if (!plan.previousManifestValid) {
      throw new Error(
        `PARTIAL mode requires a valid render cache/manifest (${plan.previousManifestError || "missing .render-cache/" + episodeId + "/render-manifest.json"}).\n` +
          `No automatic fallback to full render performed. Run \`npm run cache:migrate -- --id ${episodeId}\` or \`npm run episode:render -- --id ${episodeId} --render-mode=FULL\`.`,
      );
    }
    if (plan.reusedSegments.length === 0) {
      throw new Error(
        `PARTIAL mode found 0 reusable cached segments (all ${plan.segments.length} segments invalidated, e.g. global change or missing cache).\n` +
          `No automatic fallback to full render performed. Explicitly run \`npm run episode:render -- --id ${episodeId} --render-mode=FULL\` to rebuild the baseline cache.`,
      );
    }
  } else if (renderMode === "AUTO") {
    if (plan.previousManifestExists && !plan.previousManifestValid) {
      throw new Error(
        `Existing render manifest is invalid (${plan.previousManifestError}). Dependency scope cannot be determined safely.\n` +
          `No automatic fallback to full render performed. Run \`npm run episode:render -- --id ${episodeId} --render-mode=FULL\` explicitly.`,
      );
    }
    if (!plan.previousManifestExists && primaryVideoExists) {
      throw new Error(
        `An existing completed video exists at out/${episodeId}/video.mp4, but no incremental render cache exists yet.\n` +
          `No automatic fallback to full render performed. Run \`npm run cache:migrate -- --id ${episodeId}\` to inspect/import segments, or run \`npm run episode:render -- --id ${episodeId} --render-mode=FULL\` for one baseline segmented render.`,
      );
    }
  }

  fs.mkdirSync(plan.cachePaths.segmentsDir, { recursive: true });
  fs.mkdirSync(plan.cachePaths.audioDir, { recursive: true });
  fs.mkdirSync(plan.cachePaths.posterDir, { recursive: true });

  // Resolve non-destructive versioned output target (`out/<id>/video.mp4` -> `revisions/v002/video.mp4` -> `v003/`)
  const target = resolveOutputTarget(validation.paths.outDir, "video.mp4", {
    revision: typeof flags.revision === "string" ? flags.revision : undefined,
    overwrite: Boolean(flags.overwrite),
  });

  // 1. Render invalidated visual segments (muted, global frame numbering preserved)
  const mutedPropsPath = writeTempProps(`seg-${episodeId}`, {
    episodeId,
    config: configToRender,
    showSafeGuides,
    muteAudio: true,
    ...(validation.audioDurationSeconds !== null
      ? { audioDurationSeconds: validation.audioDurationSeconds }
      : {}),
  });

  const manifestSegments = [];
  for (const seg of plan.segments) {
    const reuse = renderMode !== "FULL" && seg.cacheHit;
    if (!reuse) {
      console.log(
        `Rendering segment ${seg.id} (${seg.label}): frames ${seg.startFrame}-${seg.endFrame} (${seg.frameCount}f @ ${fps} FPS)...`,
      );
      const segArgs = [
        "render",
        compositionId,
        seg.filePath,
        `--props=${mutedPropsPath}`,
        `--frames=${seg.startFrame}-${seg.endFrame}`,
        "--codec=h264",
        "--pixel-format=yuv420p",
        "--image-format=png",
        `--crf=${crf}`,
        "--muted",
      ];
      if (concurrency) segArgs.push(`--concurrency=${concurrency}`);
      runRemotionCli(segArgs);

      const segSha = sha256File(seg.filePath);
      const check = validateCachedSegment(seg.filePath, {
        fileSha256: segSha,
        frameCount: seg.frameCount,
      });
      if (!check.ok) {
        throw new Error(
          `Newly rendered segment ${seg.id} failed integrity check: ${check.reason}`,
        );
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
    } else {
      manifestSegments.push({
        id: seg.id,
        label: seg.label,
        startFrame: seg.startFrame,
        endFrame: seg.endFrame,
        frameCount: seg.frameCount,
        cacheKey: seg.cacheKey,
        file: seg.fileRel,
        fileSha256: seg.fileSha256 || sha256File(seg.filePath),
        sizeBytes: fs.statSync(seg.filePath).size,
      });
    }
  }

  // 2. Continuous Master Audio Track (WAV 48kHz, reused when unchanged)
  let masterAudioPath = null;
  let manifestAudio = null;
  if (plan.audio.hasAudio) {
    if (plan.audio.cacheHit && renderMode !== "FULL") {
      masterAudioPath = plan.audio.filePath;
      console.log(
        `Reusing cached continuous master audio WAV: ${path.basename(masterAudioPath)}`,
      );
      manifestAudio = {
        cacheKey: plan.audio.cacheKey,
        file: plan.audio.fileRel,
        fileSha256: plan.audio.fileSha256 || sha256File(masterAudioPath),
        sizeBytes: fs.statSync(masterAudioPath).size,
      };
    } else {
      const audioPropsPath = writeTempProps(`audio-${episodeId}`, {
        episodeId,
        config: configToRender,
        showSafeGuides: false,
        muteAudio: false,
        ...(validation.audioDurationSeconds !== null
          ? { audioDurationSeconds: validation.audioDurationSeconds }
          : {}),
      });
      masterAudioPath = plan.audio.filePath;
      console.log(`Rendering continuous master audio WAV (48 kHz)...`);
      runRemotionCli([
        "render",
        compositionId,
        masterAudioPath,
        `--props=${audioPropsPath}`,
        "--codec=wav",
      ]);
      manifestAudio = {
        cacheKey: plan.audio.cacheKey,
        file: plan.audio.fileRel,
        fileSha256: sha256File(masterAudioPath),
        sizeBytes: fs.statSync(masterAudioPath).size,
      };
    }
  }

  // 3. Final FFmpeg Assembly (Concat demuxer + video stream copy + AAC 48kHz mux)
  console.log(
    `Assembling ${plan.segments.length} segment(s) into ${target.outputPath}...`,
  );
  const orderedSegmentPaths = plan.segments.map((s) => s.filePath);
  const assembly = assembleSegmentsWithFfmpeg({
    segmentPaths: orderedSegmentPaths,
    masterAudioPath,
    outputPath: target.outputPath,
    fps,
    crf,
  });

  const finalV = assembly.finalInfo?.streams?.find((s) => s.codec_type === "video");
  const finalA = assembly.finalInfo?.streams?.find((s) => s.codec_type === "audio");
  console.log(`  Assembly    : ${assembly.method}`);
  if (finalV) {
    console.log(
      `  Verified    : ${finalV.width}x${finalV.height} @ ${finalV.r_frame_rate} FPS (${finalV.codec_name}/${finalV.pix_fmt}), frames=${finalV.nb_frames ?? "?"}, audio=${finalA ? `${finalA.codec_name} ${finalA.sample_rate}Hz` : "none"}, size=${formatBytes(fs.statSync(target.outputPath).size)}`,
    );
  }

  // 4. Automatic 4:5 Poster (reused if unchanged, skipped only when --video-only)
  let posterResult = null;
  if (!videoOnly) {
    posterResult = ensurePoster(
      target.outputDir,
      target.isRevision,
      target.revisionLabel,
    );
  }

  // 5. Export SRT + Credits + Save updated Render Manifest + Record Latest Revision
  const srtPath = path.join(target.outputDir, "captions.srt");
  if (writeSrtFromCaptions(configToRender.captions, srtPath)) {
    console.log(`  Exported    : ${srtPath}`);
  }

  const creditsPath = path.join(target.outputDir, "credits.txt");
  writeCreditsFromEpisode(
    episodeId,
    validation.sources,
    validation.manifest,
    creditsPath,
  );
  console.log(`  Exported    : ${creditsPath}`);

  const updatedManifest = {
    schemaVersion: INCREMENTAL_SCHEMA_VERSION,
    episodeId,
    updatedAt: new Date().toISOString(),
    compositionId,
    fps,
    crf: String(crf),
    totalDurationInFrames: plan.totalDurationInFrames,
    globalHash: plan.globalHash,
    segments: manifestSegments,
    audio: manifestAudio,
    poster: posterResult ? posterResult.cacheEntry : null,
    poster9x16: posterResult ? posterResult.cacheEntry9x16 : null,
  };
  const manifestPath = saveRenderManifest(episodeId, updatedManifest);

  const latestPath = recordLatestRevision(validation.paths.outDir, {
    revision: target.revisionLabel ?? "v001",
    renderMode,
    videoPath: path.relative(validation.paths.outDir, target.outputPath),
    posterPath: posterResult
      ? path.relative(validation.paths.outDir, posterResult.outputPath)
      : null,
    poster9x16Path: posterResult?.output9x16Path
      ? path.relative(validation.paths.outDir, posterResult.output9x16Path)
      : null,
    assemblyMethod: assembly.method,
    reusedSegments: effectiveReusedSegments.length,
    renderedSegments: effectiveSegmentsToRender.length,
    savedFrames: effectiveSavedFrames,
    totalFrames: plan.totalDurationInFrames,
  });

  console.log(`  Cache       : ${manifestPath}`);
  console.log(`  Revision Log: ${latestPath}`);
  console.log(`Render complete: ${target.outputPath}`);
  if (posterResult) {
    console.log(`Poster 4:5 complete: ${posterResult.outputPath}`);
    if (posterResult.output9x16Path) {
      console.log(`Poster 9:16 complete: ${posterResult.output9x16Path}`);
    }
  }
} catch (err) {
  console.error(
    `[episode:render] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
} finally {
  for (const tf of tempFiles) {
    if (fs.existsSync(tf)) {
      try {
        fs.unlinkSync(tf);
      } catch {
        // ignore temp cleanup failure
      }
    }
  }
}
