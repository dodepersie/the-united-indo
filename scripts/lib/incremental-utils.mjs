import cp from "child_process";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import {
  PROJECT_ROOT,
  PUBLIC_DIR,
  assertValidEpisodeId,
  findBundledBinary,
  probeMediaInfo,
  resolveWithin,
} from "./episode-utils.mjs";
import { readPngDimensions, sha256File, toPosixPath } from "./cloud-utils.mjs";

export const RENDER_CACHE_DIR = path.join(PROJECT_ROOT, ".render-cache");
export const INCREMENTAL_SCHEMA_VERSION = "1.0.0";
export const SUPPORTED_RENDER_MODES = [
  "AUTO",
  "FULL",
  "PARTIAL",
  "PREVIEW",
  "POSTER_ONLY",
];

function sha256String(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function stableJson(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map(stableJson).join(",") + "]";
  }
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys
      .filter((k) => value[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stableJson(value[k])}`)
      .join(",") +
    "}"
  );
}

export function getCachePaths(rawEpisodeId) {
  const id = assertValidEpisodeId(rawEpisodeId);
  const cacheDir = resolveWithin(RENDER_CACHE_DIR, id);
  return {
    id,
    cacheDir,
    manifestPath: resolveWithin(cacheDir, "render-manifest.json"),
    segmentsDir: resolveWithin(cacheDir, "segments"),
    audioDir: resolveWithin(cacheDir, "audio"),
    posterDir: resolveWithin(cacheDir, "poster"),
  };
}

export function computeTotalFrames(config, audioDurationSeconds, fps) {
  const durationSeconds =
    typeof audioDurationSeconds === "number" && audioDurationSeconds > 0
      ? audioDurationSeconds
      : config.durationMs / 1000;
  return Math.max(fps, Math.ceil(durationSeconds * fps));
}

function hashLocalPublicAsset(relSrc, memo = new Map()) {
  if (typeof relSrc !== "string" || !relSrc.trim()) return null;
  if (/^https?:\/\//i.test(relSrc) || relSrc.startsWith("data:")) {
    return { src: relSrc, remote: true };
  }
  const clean = relSrc.replace(/^\/+/, "");
  if (memo.has(clean)) return memo.get(clean);
  const abs = resolveWithin(PUBLIC_DIR, clean);
  if (!fs.existsSync(abs)) {
    const missing = { src: clean, missing: true };
    memo.set(clean, missing);
    return missing;
  }
  const stat = fs.statSync(abs);
  const entry = {
    src: clean,
    size: stat.size,
    sha256: sha256File(abs),
  };
  memo.set(clean, entry);
  return entry;
}

function listFilesSorted(dir, exts = null) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesSorted(abs, exts));
    } else if (entry.isFile()) {
      if (!exts || exts.some((e) => entry.name.endsWith(e))) {
        out.push(abs);
      }
    }
  }
  return out.sort();
}

function hashProjectFileList(absFiles) {
  return absFiles
    .filter((f) => fs.existsSync(f))
    .map((f) => ({
      path: toPosixPath(path.relative(PROJECT_ROOT, f)),
      sha256: sha256File(f),
    }));
}

function getRuntimeVersions() {
  const pkgPath = path.join(PROJECT_ROOT, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const deps = pkg.dependencies || {};
  return {
    remotion: deps.remotion || "unknown",
    remotionCli: deps["@remotion/cli"] || "unknown",
    remotionGoogleFonts: deps["@remotion/google-fonts"] || "unknown",
    remotionGsap: deps["@remotion/gsap"] || "unknown",
    gsap: deps.gsap || "unknown",
    nodeMajor: process.versions.node.split(".")[0],
  };
}

/**
 * Computes the global dependency hash for video segments.
 * Deliberately excludes Git commit SHA so unrelated commits never invalidate cached scenes.
 */
export function computeGlobalDependencies({
  config,
  fps,
  totalDurationInFrames,
  crf,
  compositionId = "FootballShort",
  showSafeGuides = false,
  assetMemo = new Map(),
}) {
  const sharedSources = [
    path.join(PROJECT_ROOT, "remotion.config.ts"),
    path.join(PROJECT_ROOT, "src", "Root.tsx"),
    path.join(PROJECT_ROOT, "src", "MasterComposition.tsx"),
    path.join(PROJECT_ROOT, "src", "ThumbnailComposition.tsx"),
    path.join(PROJECT_ROOT, "src", "compositions", "PosterComposition.tsx"),
    path.join(PROJECT_ROOT, "src", "compositions", "Thumbnail9x16Composition.tsx"),
    path.join(PROJECT_ROOT, "src", "scenes", "SceneRenderer.tsx"),
    ...listFilesSorted(path.join(PROJECT_ROOT, "src", "components"), [".ts", ".tsx"]),
    ...listFilesSorted(path.join(PROJECT_ROOT, "src", "lib"), [".ts", ".tsx"]),
  ];

  // Exclude AudioMixer.tsx from visual-only global hash so audio-only edits don't invalidate video segments
  const visualSources = sharedSources.filter(
    (f) => !f.endsWith(`${path.sep}AudioMixer.tsx`),
  );
  const sharedFonts = listFilesSorted(
    path.join(PROJECT_ROOT, "public", "shared", "fonts"),
  );
  const sharedOverlays = listFilesSorted(
    path.join(PROJECT_ROOT, "public", "shared", "overlays"),
  );

  const payload = {
    schemaVersion: INCREMENTAL_SCHEMA_VERSION,
    compositionId,
    width: 1080,
    height: 1920,
    fps,
    totalDurationInFrames,
    encoder: {
      codec: "h264",
      pixelFormat: "yuv420p",
      imageFormat: "png",
      crf: String(crf),
      muted: true,
    },
    globalFlags: {
      showProgressBar: config.showProgressBar ?? true,
      showCaptions: config.showCaptions ?? true,
      showBrandOverlay: config.showBrandOverlay ?? true,
      showThumbnailFrame0: config.showThumbnailFrame0 ?? true,
      showSafeGuides: Boolean(showSafeGuides),
    },
    defaultBackdrop: hashLocalPublicAsset(
      config.defaultBackdrop ?? "shared/backdrops/old-trafford.jpg",
      assetMemo,
    ),
    runtime: getRuntimeVersions(),
    visualSources: hashProjectFileList(visualSources),
    sharedFonts: hashProjectFileList(sharedFonts),
    sharedOverlays: hashProjectFileList(sharedOverlays),
  };

  return {
    hash: sha256String(stableJson(payload)),
    payload,
  };
}

function collectVisualAssetsFromCard(card, assetMemo) {
  if (!card || typeof card !== "object") return [];
  const srcs = [
    card.backdropImage,
    card.heroPhoto,
    card.competitionBadge?.logo,
    card.matchupPill?.homeCrest,
    card.matchupPill?.awayCrest,
    ...(Array.isArray(card.supportStrip)
      ? card.supportStrip.map((i) => i?.photo)
      : []),
  ];
  return srcs.map((s) => hashLocalPublicAsset(s, assetMemo)).filter(Boolean);
}

function collectVisualAssetsFromScene(sc, assetMemo) {
  if (!sc || typeof sc !== "object") return [];
  const srcs = [
    sc.backdrop,
    sc.photo,
    sc.secondaryPhoto,
    sc.subjectPhoto,
    sc.extraCrest,
    sc.scoreboard?.homeCrest,
    sc.scoreboard?.awayCrest,
    sc.scoreboard?.subtitleLogo,
    sc.player?.photo,
    sc.player?.secondaryPhoto,
    sc.scoreBadge?.homeCrest,
    sc.scoreBadge?.awayCrest,
    sc.competitionLogo,
    sc.homeCrest,
    sc.awayCrest,
    sc.home?.crest,
    sc.away?.crest,
    ...(Array.isArray(sc.items)
      ? sc.items.map((item) => item?.player?.photo)
      : []),
  ];
  return srcs.map((s) => hashLocalPublicAsset(s, assetMemo)).filter(Boolean);
}

function collectVisualAssetsFromOutro(outro, assetMemo) {
  if (!outro || typeof outro !== "object") return [];
  const srcs = [
    outro.backdropImage,
    outro.matchupPill?.homeCrest,
    outro.matchupPill?.awayCrest,
    ...(Array.isArray(outro.subjects)
      ? outro.subjects.map((sub) => sub?.photo)
      : []),
  ];
  return srcs.map((s) => hashLocalPublicAsset(s, assetMemo)).filter(Boolean);
}

function stripAudioFieldsFromScene(sc) {
  const { sfx: _sfx, sfxVolume: _sfxVolume, ...visualOnly } = sc;
  return visualOnly;
}

/**
 * Plans scene-aware non-overlapping frame segments covering [0, totalDurationInFrames - 1]
 * with zero gaps and zero duplicated frames.
 */
export function planSegments(
  config,
  totalDurationInFrames,
  fps,
  { preferredDurationSec = 10 } = {},
) {
  const msToFrame = (ms) => Math.max(0, Math.round((ms / 1000) * fps));
  const overlapFrames = Math.round(0.25 * fps);
  const introEnd = Math.min(
    totalDurationInFrames,
    Math.max(1, msToFrame(config.intro?.durationMs ?? 1500)),
  );
  const outroStart = Math.min(
    totalDurationInFrames - 1,
    msToFrame(config.outroStartMs ?? config.durationMs),
  );

  // Collect exact scene boundaries
  const boundarySet = new Set([0, introEnd, outroStart, totalDurationInFrames]);
  const scenes = Array.isArray(config.scenes) ? config.scenes : [];
  for (const sc of scenes) {
    const sf = Math.min(totalDurationInFrames, msToFrame(sc.startMs));
    const ef = Math.min(totalDurationInFrames, msToFrame(sc.endMs));
    boundarySet.add(sf);
    boundarySet.add(ef);
  }

  const rawBounds = [...boundarySet]
    .filter((b) => b >= 0 && b <= totalDurationInFrames)
    .sort((a, b) => a - b);

  // Split overly long intervals (> 1.5x preferredDurationSec) into balanced ~preferredDurationSec chunks
  const preferredFrames = Math.max(fps * 2, Math.round(preferredDurationSec * fps));
  const maxSingleSegmentFrames = Math.round(preferredFrames * 1.5);

  const finalIntervals = [];
  for (let i = 0; i < rawBounds.length - 1; i++) {
    const start = rawBounds[i];
    const endExcl = rawBounds[i + 1];
    const len = endExcl - start;
    if (len <= 0) continue;

    if (len > maxSingleSegmentFrames) {
      const parts = Math.max(2, Math.round(len / preferredFrames));
      let cur = start;
      for (let p = 0; p < parts; p++) {
        const next =
          p === parts - 1 ? endExcl : start + Math.round(((p + 1) * len) / parts);
        if (next > cur) {
          finalIntervals.push({ startFrame: cur, endFrame: next - 1 });
          cur = next;
        }
      }
    } else {
      finalIntervals.push({ startFrame: start, endFrame: endExcl - 1 });
    }
  }

  // Validate complete coverage without gaps or duplicates
  if (finalIntervals.length === 0) {
    throw new Error("Segment planner produced 0 segments.");
  }
  if (
    finalIntervals[0].startFrame !== 0 ||
    finalIntervals[finalIntervals.length - 1].endFrame !==
      totalDurationInFrames - 1
  ) {
    throw new Error("Segment planner failed to cover full timeline [0..N-1].");
  }
  for (let i = 1; i < finalIntervals.length; i++) {
    if (finalIntervals[i].startFrame !== finalIntervals[i - 1].endFrame + 1) {
      throw new Error(
        `Non-contiguous segment boundary between segment ${i - 1} and ${i}.`,
      );
    }
  }

  // Enrich each segment with exact visual dependencies (including 0.25s transition overlap tails!)
  return finalIntervals.map((interval, idx) => {
    const { startFrame, endFrame } = interval;
    const frameCount = endFrame - startFrame + 1;
    const startMs = (startFrame / fps) * 1000;
    const endMs = ((endFrame + 1) / fps) * 1000;

    const includesIntro =
      startFrame <= introEnd + overlapFrames - 1 && endFrame >= 0;
    const includesOutro = endFrame >= outroStart;

    const contributingScenes = [];
    for (const sc of scenes) {
      const scStart = msToFrame(sc.startMs);
      const scEndWithOverlap = msToFrame(sc.endMs) + overlapFrames - 1;
      if (startFrame <= scEndWithOverlap && endFrame >= scStart) {
        contributingScenes.push(sc);
      }
    }

    const captions = Array.isArray(config.captions) ? config.captions : [];
    const contributingCaptions = captions.filter(
      (g) => g.startMs <= endMs + 60 && g.endMs + 60 >= startMs,
    );

    const primaryLabel =
      contributingScenes.length > 0
        ? contributingScenes[contributingScenes.length - 1].id
        : includesOutro
          ? "outro"
          : "intro";

    return {
      index: idx,
      id: `seg-${String(idx + 1).padStart(3, "0")}`,
      label: primaryLabel,
      startFrame,
      endFrame,
      frameCount,
      startSec: Number((startFrame / fps).toFixed(3)),
      endSec: Number(((endFrame + 1) / fps).toFixed(3)),
      includesIntro,
      includesOutro,
      contributingSceneIds: contributingScenes.map((s) => s.id),
      contributingScenes,
      contributingCaptions,
    };
  });
}

export function computeSegmentHash(
  segment,
  { config, globalHash, fps, assetMemo = new Map() },
) {
  const payload = {
    globalHash,
    startFrame: segment.startFrame,
    endFrame: segment.endFrame,
    fps,
    intro: segment.includesIntro
      ? {
          config: config.intro,
          assets: collectVisualAssetsFromCard(config.intro, assetMemo),
        }
      : null,
    frame0Cover:
      segment.startFrame === 0
        ? {
            showThumbnailFrame0: config.showThumbnailFrame0 ?? true,
            poster: config.poster ?? null,
            blurBackdropAsset: hashLocalPublicAsset(
              config.poster?.blurBackdropImage,
              assetMemo,
            ),
            assets: collectVisualAssetsFromCard(
              { ...(config.intro ?? {}), ...(config.poster ?? {}) },
              assetMemo,
            ),
          }
        : null,
    scenes: segment.contributingScenes.map((sc) => ({
      config: stripAudioFieldsFromScene(sc),
      assets: collectVisualAssetsFromScene(sc, assetMemo),
    })),
    outro: segment.includesOutro
      ? {
          outroStartMs: config.outroStartMs,
          config: config.outro,
          assets: collectVisualAssetsFromOutro(config.outro, assetMemo),
        }
      : null,
    captions: segment.contributingCaptions,
  };
  return sha256String(stableJson(payload));
}

export function computeAudioDependencies({
  config,
  fps,
  totalDurationInFrames,
  assetMemo = new Map(),
}) {
  const scenes = Array.isArray(config.scenes) ? config.scenes : [];
  const sceneSfx = scenes
    .filter((s) => Boolean(s.sfx))
    .map((s) => ({
      id: s.id,
      startMs: s.startMs,
      sfx: s.sfx,
      sfxVolume: s.sfxVolume ?? 0.18,
      asset: hashLocalPublicAsset(s.sfx, assetMemo),
    }));

  const customSfx = (config.audio?.sfx ?? []).map((cue) => ({
    ...cue,
    asset: hashLocalPublicAsset(cue.src, assetMemo),
  }));

  const hasAudio = Boolean(
    config.audio?.narrationSrc ||
      config.audio?.bgmSrc ||
      sceneSfx.length > 0 ||
      customSfx.length > 0,
  );

  const mixerPath = path.join(PROJECT_ROOT, "src", "components", "AudioMixer.tsx");

  const payload = {
    schemaVersion: INCREMENTAL_SCHEMA_VERSION,
    hasAudio,
    fps,
    totalDurationInFrames,
    sampleRate: 48000,
    format: "wav",
    narration: hashLocalPublicAsset(config.audio?.narrationSrc, assetMemo),
    bgm: hashLocalPublicAsset(config.audio?.bgmSrc, assetMemo),
    bgmVolumes: {
      speaking: config.audio?.bgmSpeakingVolume ?? 0.075,
      pause: config.audio?.bgmPauseVolume ?? 0.12,
      solo: config.audio?.bgmSoloVolume ?? 0.24,
    },
    silences: config.silences ?? [],
    sceneSfx,
    customSfx,
    audioMixerHash: fs.existsSync(mixerPath) ? sha256File(mixerPath) : null,
  };

  return {
    hasAudio,
    hash: sha256String(stableJson(payload)),
    payload,
  };
}

export function computePosterDependencies({
  config,
  showSafeGuides = false,
  assetMemo = new Map(),
}) {
  const posterSources = [
    path.join(PROJECT_ROOT, "src", "compositions", "PosterComposition.tsx"),
    path.join(PROJECT_ROOT, "src", "compositions", "Thumbnail9x16Composition.tsx"),
    path.join(PROJECT_ROOT, "src", "ThumbnailComposition.tsx"),
    path.join(PROJECT_ROOT, "src", "components", "CinematicIntro.tsx"),
    path.join(PROJECT_ROOT, "src", "components", "SafeAreaGuides.tsx"),
    path.join(PROJECT_ROOT, "src", "lib", "theme.ts"),
    path.join(PROJECT_ROOT, "src", "lib", "fonts.ts"),
    path.join(PROJECT_ROOT, "src", "lib", "assets.ts"),
  ];

  const mergedCard = {
    ...(config.intro ?? {}),
    ...(config.poster ?? {}),
  };

  const payload = {
    schemaVersion: INCREMENTAL_SCHEMA_VERSION,
    width: 1080,
    height: 1350,
    extended9x16: { width: 1080, height: 1920 },
    format: "png",
    showBrandOverlay: config.showBrandOverlay ?? true,
    showSafeGuides: Boolean(showSafeGuides),
    brandOverlay4x5: hashLocalPublicAsset(
      "shared/overlays/thumbnail-overlay-4x5.png",
      assetMemo,
    ),
    defaultBackdrop: hashLocalPublicAsset(
      config.defaultBackdrop ?? "shared/backdrops/old-trafford.jpg",
      assetMemo,
    ),
    card: mergedCard,
    assets: collectVisualAssetsFromCard(mergedCard, assetMemo),
    sources: hashProjectFileList(posterSources),
  };

  return {
    hash: sha256String(stableJson(payload)),
    payload,
  };
}

export function loadRenderManifest(episodeId) {
  const cachePaths = getCachePaths(episodeId);
  if (!fs.existsSync(cachePaths.manifestPath)) {
    return { exists: false, manifest: null, error: null };
  }
  try {
    const manifest = JSON.parse(
      fs.readFileSync(cachePaths.manifestPath, "utf8"),
    );
    if (manifest.episodeId !== cachePaths.id) {
      return {
        exists: true,
        manifest: null,
        error: `Manifest episodeId "${manifest.episodeId}" does not match "${cachePaths.id}".`,
      };
    }
    return { exists: true, manifest, error: null };
  } catch (err) {
    return {
      exists: true,
      manifest: null,
      error: `Corrupted render-manifest.json: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export function saveRenderManifest(episodeId, manifest) {
  const cachePaths = getCachePaths(episodeId);
  fs.mkdirSync(cachePaths.cacheDir, { recursive: true });
  fs.writeFileSync(
    cachePaths.manifestPath,
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8",
  );
  return cachePaths.manifestPath;
}

export function probeFirstFrameKeyframe(absPath) {
  const ffprobe = findBundledBinary("ffprobe");
  const res = cp.spawnSync(
    ffprobe,
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-read_intervals",
      "%+#1",
      "-show_entries",
      "packet=flags",
      "-of",
      "json",
      absPath,
    ],
    { encoding: "utf8" },
  );
  if (res.status !== 0 || !res.stdout) return null;
  try {
    const data = JSON.parse(res.stdout);
    const flags = data?.packets?.[0]?.flags ?? "";
    return typeof flags === "string" && flags.includes("K");
  } catch {
    return null;
  }
}

/**
 * Validates cached segment file integrity, SHA-256, codec parameters, frame count, and leading keyframe.
 */
export function validateCachedSegment(absPath, expected) {
  if (!absPath || !fs.existsSync(absPath)) {
    return { ok: false, reason: "missing segment file" };
  }
  if (expected.fileSha256) {
    const actualSha = sha256File(absPath);
    if (actualSha !== expected.fileSha256) {
      return { ok: false, reason: "segment SHA-256 mismatch" };
    }
  }

  const info = probeMediaInfo(absPath);
  if (!info) {
    // If ffprobe cannot execute in a restricted environment, fall back to size + SHA-256 check
    if (expected.fileSha256 && fs.statSync(absPath).size > 0) {
      return { ok: true, probeSkipped: true, stream: null };
    }
    return { ok: false, reason: "ffprobe failed to inspect segment" };
  }

  const vStream = info.streams?.find((s) => s.codec_type === "video");
  if (!vStream) {
    return { ok: false, reason: "no video stream in cached segment" };
  }
  if (vStream.codec_name !== "h264" || vStream.pix_fmt !== "yuv420p") {
    return {
      ok: false,
      reason: `incompatible codec/pix_fmt (${vStream.codec_name}/${vStream.pix_fmt})`,
    };
  }
  if (vStream.width !== 1080 || vStream.height !== 1920) {
    return {
      ok: false,
      reason: `incompatible resolution (${vStream.width}x${vStream.height})`,
    };
  }
  const nbFrames = Number(vStream.nb_frames);
  if (
    Number.isFinite(nbFrames) &&
    nbFrames > 0 &&
    expected.frameCount &&
    nbFrames !== expected.frameCount
  ) {
    return {
      ok: false,
      reason: `frame count mismatch (expected ${expected.frameCount}, got ${nbFrames})`,
    };
  }

  const startsWithKeyframe = probeFirstFrameKeyframe(absPath);
  if (startsWithKeyframe === false) {
    return { ok: false, reason: "segment does not start with an IDR keyframe" };
  }

  return { ok: true, probeSkipped: false, stream: vStream };
}

export function validateCachedPoster(absPath, expectedSha) {
  if (!absPath || !fs.existsSync(absPath)) return false;
  if (expectedSha && sha256File(absPath) !== expectedSha) return false;
  const dims = readPngDimensions(absPath);
  return Boolean(dims && dims.width === 1080 && dims.height === 1350);
}

export function validateCachedPoster9x16(absPath, expectedSha) {
  if (!absPath || !fs.existsSync(absPath)) return false;
  if (expectedSha && sha256File(absPath) !== expectedSha) return false;
  const dims = readPngDimensions(absPath);
  return Boolean(dims && dims.width === 1080 && dims.height === 1920);
}

/**
 * Compares current episode dependencies against previous render-manifest.json
 * to build an exact incremental render plan.
 */
export function buildIncrementalPlan({
  episodeId,
  config,
  audioDurationSeconds,
  fps,
  crf,
  compositionId = "FootballShort",
  showSafeGuides = false,
  preferredDurationSec = 10,
}) {
  const cachePaths = getCachePaths(episodeId);
  const totalDurationInFrames = computeTotalFrames(
    config,
    audioDurationSeconds,
    fps,
  );
  const assetMemo = new Map();

  const globalDeps = computeGlobalDependencies({
    config,
    fps,
    totalDurationInFrames,
    crf,
    compositionId,
    showSafeGuides,
    assetMemo,
  });

  const plannedSegments = planSegments(config, totalDurationInFrames, fps, {
    preferredDurationSec,
  });

  const audioDeps = computeAudioDependencies({
    config,
    fps,
    totalDurationInFrames,
    assetMemo,
  });

  const posterDeps = computePosterDependencies({
    config,
    showSafeGuides,
    assetMemo,
  });

  const prev = loadRenderManifest(episodeId);
  const prevSegmentsByHash = new Map();
  if (prev.manifest && Array.isArray(prev.manifest.segments)) {
    for (const seg of prev.manifest.segments) {
      if (seg && seg.cacheKey && seg.file) {
        prevSegmentsByHash.set(seg.cacheKey, seg);
      }
    }
  }

  const segments = plannedSegments.map((seg) => {
    const cacheKey = computeSegmentHash(seg, {
      config,
      globalHash: globalDeps.hash,
      fps,
      assetMemo,
    });
    const fileName = `${seg.id}-${cacheKey.slice(0, 12)}.mp4`;
    const filePath = resolveWithin(cachePaths.segmentsDir, fileName);

    const prevEntry = prevSegmentsByHash.get(cacheKey);
    let cacheHit = false;
    let invalidationReason = prev.exists
      ? prev.error || "segment dependencies changed"
      : "no previous render manifest";

    if (prevEntry) {
      const candidatePath = resolveWithin(
        cachePaths.cacheDir,
        prevEntry.file,
      );
      const check = validateCachedSegment(candidatePath, {
        fileSha256: prevEntry.fileSha256,
        frameCount: seg.frameCount,
      });
      if (check.ok) {
        cacheHit = true;
        invalidationReason = null;
      } else {
        invalidationReason = check.reason;
      }
    }

    return {
      ...seg,
      cacheKey,
      fileRel: toPosixPath(path.relative(cachePaths.cacheDir, filePath)),
      filePath: cacheHit
        ? resolveWithin(cachePaths.cacheDir, prevEntry.file)
        : filePath,
      fileSha256: cacheHit ? prevEntry.fileSha256 : null,
      cacheHit,
      invalidationReason,
    };
  });

  // Audio cache check
  const audioFileName = `master-audio-${audioDeps.hash.slice(0, 12)}.wav`;
  const audioFilePath = resolveWithin(cachePaths.audioDir, audioFileName);
  let audioCacheHit = false;
  if (
    audioDeps.hasAudio &&
    prev.manifest?.audio?.cacheKey === audioDeps.hash &&
    prev.manifest?.audio?.file
  ) {
    const prevAudioAbs = resolveWithin(
      cachePaths.cacheDir,
      prev.manifest.audio.file,
    );
    if (
      fs.existsSync(prevAudioAbs) &&
      (!prev.manifest.audio.fileSha256 ||
        sha256File(prevAudioAbs) === prev.manifest.audio.fileSha256)
    ) {
      audioCacheHit = true;
    }
  }

  // Poster cache check (4:5 + paired 9:16 blurred-extension cover)
  const posterFileName = `poster-${posterDeps.hash.slice(0, 12)}.png`;
  const posterFilePath = resolveWithin(cachePaths.posterDir, posterFileName);
  let posterCacheHit = false;
  if (
    prev.manifest?.poster?.cacheKey === posterDeps.hash &&
    prev.manifest?.poster?.file
  ) {
    const prevPosterAbs = resolveWithin(
      cachePaths.cacheDir,
      prev.manifest.poster.file,
    );
    if (
      validateCachedPoster(prevPosterAbs, prev.manifest.poster.fileSha256)
    ) {
      posterCacheHit = true;
    }
  }

  const poster9x16FileName = `poster-9x16-${posterDeps.hash.slice(0, 12)}.png`;
  const poster9x16FilePath = resolveWithin(
    cachePaths.posterDir,
    poster9x16FileName,
  );
  let poster9x16CacheHit = false;
  if (
    prev.manifest?.poster9x16?.cacheKey === posterDeps.hash &&
    prev.manifest?.poster9x16?.file
  ) {
    const prevPoster9x16Abs = resolveWithin(
      cachePaths.cacheDir,
      prev.manifest.poster9x16.file,
    );
    if (
      validateCachedPoster9x16(
        prevPoster9x16Abs,
        prev.manifest.poster9x16.fileSha256,
      )
    ) {
      poster9x16CacheHit = true;
    }
  }

  const reusedSegments = segments.filter((s) => s.cacheHit);
  const segmentsToRender = segments.filter((s) => !s.cacheHit);
  const savedFrames = reusedSegments.reduce((sum, s) => sum + s.frameCount, 0);

  return {
    episodeId: cachePaths.id,
    cachePaths,
    fps,
    crf: String(crf),
    compositionId,
    totalDurationInFrames,
    globalHash: globalDeps.hash,
    previousManifestExists: prev.exists,
    previousManifestValid: Boolean(prev.manifest),
    previousManifestError: prev.error,
    segments,
    reusedSegments,
    segmentsToRender,
    savedFrames,
    savedPercent: Number(
      ((savedFrames / Math.max(1, totalDurationInFrames)) * 100).toFixed(1),
    ),
    audio: {
      hasAudio: audioDeps.hasAudio,
      cacheKey: audioDeps.hash,
      cacheHit: audioCacheHit,
      fileRel: toPosixPath(path.relative(cachePaths.cacheDir, audioFilePath)),
      filePath: audioCacheHit
        ? resolveWithin(cachePaths.cacheDir, prev.manifest.audio.file)
        : audioFilePath,
      fileSha256: audioCacheHit ? prev.manifest.audio.fileSha256 : null,
    },
    poster: {
      cacheKey: posterDeps.hash,
      cacheHit: posterCacheHit,
      fileRel: toPosixPath(path.relative(cachePaths.cacheDir, posterFilePath)),
      filePath: posterCacheHit
        ? resolveWithin(cachePaths.cacheDir, prev.manifest.poster.file)
        : posterFilePath,
      fileSha256: posterCacheHit ? prev.manifest.poster.fileSha256 : null,
    },
    poster9x16: {
      cacheKey: posterDeps.hash,
      cacheHit: poster9x16CacheHit,
      fileRel: toPosixPath(
        path.relative(cachePaths.cacheDir, poster9x16FilePath),
      ),
      filePath: poster9x16CacheHit
        ? resolveWithin(cachePaths.cacheDir, prev.manifest.poster9x16.file)
        : poster9x16FilePath,
      fileSha256: poster9x16CacheHit
        ? prev.manifest.poster9x16.fileSha256
        : null,
    },
  };
}

export function checkConcatCompatibility(segmentPaths) {
  const streams = [];
  for (const p of segmentPaths) {
    const info = probeMediaInfo(p);
    const v = info?.streams?.find((s) => s.codec_type === "video");
    if (!v) {
      return {
        compatible: false,
        reason: `Could not probe video stream for ${path.basename(p)}`,
      };
    }
    streams.push({ file: path.basename(p), stream: v });
  }

  const ref = streams[0].stream;
  for (let i = 1; i < streams.length; i++) {
    const cur = streams[i].stream;
    const checks = [
      ["codec_name", ref.codec_name, cur.codec_name],
      ["pix_fmt", ref.pix_fmt, cur.pix_fmt],
      ["width", ref.width, cur.width],
      ["height", ref.height, cur.height],
      ["r_frame_rate", ref.r_frame_rate, cur.r_frame_rate],
      ["time_base", ref.time_base, cur.time_base],
    ];
    for (const [field, a, b] of checks) {
      if (a !== b) {
        return {
          compatible: false,
          reason: `Mismatch in ${field} between ${streams[0].file} (${a}) and ${streams[i].file} (${b})`,
        };
      }
    }
  }
  return { compatible: true, reason: null, refStream: ref };
}

/**
 * Concatenates ordered H.264 segments via FFmpeg concat demuxer with `-c:v copy`
 * (zero re-encoding of unchanged segments) and muxes the continuous master WAV as AAC 48kHz.
 */
export function assembleSegmentsWithFfmpeg({
  segmentPaths,
  masterAudioPath,
  outputPath,
  fps,
  crf = "17",
}) {
  if (!Array.isArray(segmentPaths) || segmentPaths.length === 0) {
    throw new Error("No segment files provided for FFmpeg assembly.");
  }

  const ffmpeg = findBundledBinary("ffmpeg");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const concatListPath = path.join(
    os.tmpdir(),
    `the-united-indo-concat-${Date.now()}.txt`,
  );

  const listLines = segmentPaths.map((p) => {
    const escaped = p.replace(/\\/g, "/").replace(/'/g, "'\\''");
    return `file '${escaped}'`;
  });
  fs.writeFileSync(concatListPath, listLines.join("\n") + "\n", "utf8");

  const compat = checkConcatCompatibility(segmentPaths);
  const useStreamCopy = compat.compatible;

  try {
    const args = ["-y", "-f", "concat", "-safe", "0", "-i", concatListPath];

    if (masterAudioPath && fs.existsSync(masterAudioPath)) {
      args.push("-i", masterAudioPath);
    }

    if (useStreamCopy) {
      args.push("-c:v", "copy");
    } else {
      console.warn(
        `[assembly] Stream copy unsafe (${compat.reason}). Falling back to compatible H.264 re-encode.`,
      );
      args.push(
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        String(crf),
        "-r",
        String(fps),
      );
    }

    if (masterAudioPath && fs.existsSync(masterAudioPath)) {
      args.push(
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:a",
        "aac",
        "-ar",
        "48000",
        "-b:a",
        "192k",
        "-shortest",
      );
    } else {
      args.push("-an");
    }

    args.push("-movflags", "+faststart", outputPath);

    const res = cp.spawnSync(ffmpeg, args, {
      cwd: PROJECT_ROOT,
      encoding: "utf8",
    });

    if (res.error) {
      throw res.error;
    }
    if (res.status !== 0) {
      throw new Error(
        `FFmpeg assembly failed (exit ${res.status}): ${(res.stderr || res.stdout || "").trim()}`,
      );
    }

    const finalInfo = probeMediaInfo(outputPath);
    return {
      method: useStreamCopy ? "concat-demuxer-stream-copy" : "compatible-reencode",
      compatibilityNote: compat.reason,
      finalInfo,
    };
  } finally {
    if (fs.existsSync(concatListPath)) {
      try {
        fs.unlinkSync(concatListPath);
      } catch {
        // ignore temp cleanup
      }
    }
  }
}
