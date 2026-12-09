import cp from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PROJECT_ROOT = path.resolve(__dirname, "..", "..");
export const EPISODES_DIR = path.join(PROJECT_ROOT, "episodes");
export const PUBLIC_DIR = path.join(PROJECT_ROOT, "public");
export const PUBLIC_SHARED_DIR = path.join(PUBLIC_DIR, "shared");
export const PUBLIC_EPISODES_DIR = path.join(PUBLIC_DIR, "episodes");
export const OUT_DIR = path.join(PROJECT_ROOT, "out");
export const TEMPLATES_DIR = path.join(PROJECT_ROOT, "templates");
export const PRESETS_DIR = path.join(PROJECT_ROOT, "presets");

export const EPISODE_ID_REGEX =
  /^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const REVISION_REGEX = /^[a-zA-Z0-9._-]+$/;

/**
 * Parses CLI flags (`--id foo`, `--id=foo`, `--overwrite`) and positional args.
 */
export function parseCliArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--") continue;
    if (arg.startsWith("--")) {
      const eqIdx = arg.indexOf("=");
      if (eqIdx !== -1) {
        const key = arg.slice(2, eqIdx);
        const value = arg.slice(eqIdx + 1);
        flags[key] = value;
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("--")) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

/**
 * Validates episode ID format (`YYYY-MM-DD-topic-slug`) and rejects traversal.
 */
export function assertValidEpisodeId(rawId) {
  if (typeof rawId !== "string" || rawId.trim() === "") {
    throw new Error(
      "Missing required --id <episode_id> (expected format: YYYY-MM-DD-topic-slug).",
    );
  }
  const id = rawId.trim();
  if (
    id.includes("..") ||
    id.includes("/") ||
    id.includes("\\") ||
    id.includes(":") ||
    !EPISODE_ID_REGEX.test(id)
  ) {
    throw new Error(
      `Invalid episode ID "${id}". Must match YYYY-MM-DD-topic-slug (lowercase ASCII, digits, and hyphens only; no path traversal).`,
    );
  }
  const [, monthStr, dayStr] = id.split("-");
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(
      `Invalid calendar date prefix in episode ID "${id}". Expected valid YYYY-MM-DD.`,
    );
  }
  return id;
}

/**
 * Resolves a child path and guarantees it stays strictly inside `rootDir`.
 */
export function resolveWithin(rootDir, ...segments) {
  const absRoot = path.resolve(rootDir);
  const resolved = path.resolve(absRoot, ...segments);
  const rel = path.relative(absRoot, resolved);
  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(
      `Path traversal rejected: "${segments.join("/")}" escapes "${absRoot}".`,
    );
  }
  return resolved;
}

/**
 * Returns all canonical filesystem paths for a validated episode ID.
 */
export function getEpisodePaths(rawId) {
  const id = assertValidEpisodeId(rawId);
  const episodeDir = resolveWithin(EPISODES_DIR, id);
  const publicEpisodeDir = resolveWithin(PUBLIC_EPISODES_DIR, id);
  const outDir = resolveWithin(OUT_DIR, id);

  return {
    id,
    episodeDir,
    episodeJson: resolveWithin(episodeDir, "episode.json"),
    promptJson: resolveWithin(episodeDir, "production-prompt.json"),
    sourcesJson: resolveWithin(episodeDir, "sources.json"),
    manifestJson: resolveWithin(episodeDir, "asset-manifest.json"),
    publicEpisodeDir,
    publicImagesDir: resolveWithin(publicEpisodeDir, "images"),
    publicLogosDir: resolveWithin(publicEpisodeDir, "logos"),
    publicAudioDir: resolveWithin(publicEpisodeDir, "audio"),
    outDir,
  };
}

export function findRemotionCli() {
  const cliPath = path.join(
    PROJECT_ROOT,
    "node_modules",
    "@remotion",
    "cli",
    "remotion-cli.js",
  );
  if (!fs.existsSync(cliPath)) {
    throw new Error(
      `Remotion CLI not found at ${cliPath}. Run "npm ci" to install dependencies.`,
    );
  }
  return cliPath;
}

export function findBundledBinary(toolName) {
  const remotionDir = path.join(PROJECT_ROOT, "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    const dirs = fs
      .readdirSync(remotionDir)
      .filter((d) => d.startsWith("compositor-"));
    for (const d of dirs) {
      const winBin = path.join(remotionDir, d, `${toolName}.exe`);
      const unixBin = path.join(remotionDir, d, toolName);
      if (fs.existsSync(winBin)) return winBin;
      if (fs.existsSync(unixBin)) return unixBin;
    }
  }
  return toolName;
}

export function probeMediaInfo(absPath) {
  if (!fs.existsSync(absPath)) return null;
  const ffprobe = findBundledBinary("ffprobe");
  const res = cp.spawnSync(
    ffprobe,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration,bit_rate,size:stream=codec_type,codec_name,profile,level,width,height,r_frame_rate,avg_frame_rate,time_base,pix_fmt,nb_frames,sample_rate,channels",
      "-of",
      "json",
      absPath,
    ],
    { encoding: "utf8" },
  );
  if (res.status !== 0 || !res.stdout) return null;
  try {
    return JSON.parse(res.stdout);
  } catch {
    return null;
  }
}

export function probeAudioDurationSeconds(absPath) {
  const info = probeMediaInfo(absPath);
  const dur = Number(info?.format?.duration);
  return Number.isFinite(dur) && dur > 0 ? dur : null;
}

function isLocalAssetPath(value) {
  if (typeof value !== "string" || value.trim() === "") return false;
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return false;
  return true;
}

/**
 * Collects all local `public/` asset paths referenced by an episode config.
 */
export function collectReferencedAssets(config) {
  const refs = [];
  const add = (field, value) => {
    if (isLocalAssetPath(value)) {
      refs.push({ field, src: value.replace(/^\/+/, "") });
    }
  };

  add("defaultBackdrop", config.defaultBackdrop);

  if (config.audio) {
    add("audio.narrationSrc", config.audio.narrationSrc);
    add("audio.bgmSrc", config.audio.bgmSrc);
    if (Array.isArray(config.audio.sfx)) {
      config.audio.sfx.forEach((cue, i) =>
        add(`audio.sfx[${i}].src`, cue?.src),
      );
    }
  }

  const collectCardAssets = (prefix, card) => {
    if (!card || typeof card !== "object") return;
    add(`${prefix}.backdropImage`, card.backdropImage);
    add(`${prefix}.heroPhoto`, card.heroPhoto);
    add(`${prefix}.competitionBadge.logo`, card.competitionBadge?.logo);
    if (Array.isArray(card.supportStrip)) {
      card.supportStrip.forEach((item, i) =>
        add(`${prefix}.supportStrip[${i}].photo`, item?.photo),
      );
    }
    add(`${prefix}.matchupPill.homeCrest`, card.matchupPill?.homeCrest);
    add(`${prefix}.matchupPill.awayCrest`, card.matchupPill?.awayCrest);
  };

  collectCardAssets("intro", config.intro);
  collectCardAssets("poster", config.poster);

  if (Array.isArray(config.scenes)) {
    config.scenes.forEach((sc, i) => {
      const p = `scenes[${i}]`;
      if (!sc || typeof sc !== "object") return;
      add(`${p}.backdrop`, sc.backdrop);
      add(`${p}.sfx`, sc.sfx);
      add(`${p}.photo`, sc.photo);
      add(`${p}.secondaryPhoto`, sc.secondaryPhoto);
      add(`${p}.subjectPhoto`, sc.subjectPhoto);
      add(`${p}.extraCrest`, sc.extraCrest);
      add(`${p}.scoreboard.homeCrest`, sc.scoreboard?.homeCrest);
      add(`${p}.scoreboard.awayCrest`, sc.scoreboard?.awayCrest);
      add(`${p}.scoreboard.subtitleLogo`, sc.scoreboard?.subtitleLogo);
      add(`${p}.player.photo`, sc.player?.photo);
      add(`${p}.player.secondaryPhoto`, sc.player?.secondaryPhoto);
      add(`${p}.scoreBadge.homeCrest`, sc.scoreBadge?.homeCrest);
      add(`${p}.scoreBadge.awayCrest`, sc.scoreBadge?.awayCrest);
      add(`${p}.competitionLogo`, sc.competitionLogo);
      add(`${p}.homeCrest`, sc.homeCrest);
      add(`${p}.awayCrest`, sc.awayCrest);
      add(`${p}.home.crest`, sc.home?.crest);
      add(`${p}.away.crest`, sc.away?.crest);
      if (Array.isArray(sc.items)) {
        sc.items.forEach((item, j) =>
          add(`${p}.items[${j}].player.photo`, item?.player?.photo),
        );
      }
    });
  }

  if (config.outro) {
    add("outro.backdropImage", config.outro.backdropImage);
    add("outro.matchupPill.homeCrest", config.outro.matchupPill?.homeCrest);
    add("outro.matchupPill.awayCrest", config.outro.matchupPill?.awayCrest);
    if (Array.isArray(config.outro.subjects)) {
      config.outro.subjects.forEach((sub, i) =>
        add(`outro.subjects[${i}].photo`, sub?.photo),
      );
    }
  }

  return refs;
}

function readJsonFile(absPath, label, errors) {
  if (!fs.existsSync(absPath)) {
    errors.push(`Missing required file: ${label} (${absPath})`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(absPath, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${label}: ${err.message}`);
    return null;
  }
}

/**
 * Validates episode metadata, structure, and referenced local assets.
 */
export function validateEpisode(
  rawId,
  options = { mode: "video", requireNarration: false },
) {
  const errors = [];
  const warnings = [];
  const mode = options.mode || "video";
  const requireNarration = Boolean(options.requireNarration);

  let paths;
  try {
    paths = getEpisodePaths(rawId);
  } catch (err) {
    return {
      ok: false,
      errors: [err.message],
      warnings,
      paths: null,
      episode: null,
      prompt: null,
      sources: null,
      manifest: null,
      referencedAssets: [],
      missingAssets: [],
      audioDurationSeconds: null,
    };
  }

  if (!fs.existsSync(paths.episodeDir)) {
    errors.push(`Episode directory does not exist: ${paths.episodeDir}`);
    return {
      ok: false,
      errors,
      warnings,
      paths,
      episode: null,
      prompt: null,
      sources: null,
      manifest: null,
      referencedAssets: [],
      missingAssets: [],
      audioDurationSeconds: null,
    };
  }

  const episode = readJsonFile(paths.episodeJson, "episode.json", errors);
  const prompt = readJsonFile(
    paths.promptJson,
    "production-prompt.json",
    errors,
  );
  const sources = readJsonFile(paths.sourcesJson, "sources.json", errors);
  const manifest = readJsonFile(
    paths.manifestJson,
    "asset-manifest.json",
    errors,
  );

  let referencedAssets = [];
  const missingAssets = [];
  let audioDurationSeconds = null;

  if (episode) {
    if (episode.episodeId && episode.episodeId !== paths.id) {
      errors.push(
        `episode.json episodeId ("${episode.episodeId}") does not match folder ID ("${paths.id}").`,
      );
    }
    if (!episode.projectTitle || typeof episode.projectTitle !== "string") {
      errors.push("episode.json is missing required string field: projectTitle");
    }
    if (!episode.intro || typeof episode.intro !== "object") {
      errors.push("episode.json is missing required object field: intro");
    }

    if (mode === "video") {
      if (typeof episode.fps !== "number" || episode.fps <= 0) {
        errors.push("episode.json must define a positive numeric fps (default 120).");
      } else if (episode.fps !== 120) {
        warnings.push(
          `episode.json fps is ${episode.fps} (studio flagship standard is 120 FPS).`,
        );
      }
      if (typeof episode.durationMs !== "number" || episode.durationMs <= 0) {
        errors.push("episode.json must define a positive durationMs.");
      }
      if (!Array.isArray(episode.scenes)) {
        errors.push("episode.json must define a scenes array.");
      } else {
        episode.scenes.forEach((sc, i) => {
          if (!sc.id || !sc.type) {
            errors.push(`scenes[${i}] is missing id or type.`);
          }
          if (
            typeof sc.startMs !== "number" ||
            typeof sc.endMs !== "number" ||
            sc.startMs < 0 ||
            sc.endMs <= sc.startMs
          ) {
            errors.push(
              `scenes[${i}] ("${sc.id || i}") has invalid timing: startMs=${sc.startMs}, endMs=${sc.endMs}.`,
            );
          }
        });
      }
      if (!episode.outro || typeof episode.outro !== "object") {
        errors.push("episode.json is missing required object field: outro");
      }
    }

    referencedAssets = collectReferencedAssets(episode);
    for (const ref of referencedAssets) {
      if (mode !== "video" && ref.field.startsWith("audio.")) {
        continue;
      }
      let absAsset;
      try {
        absAsset = resolveWithin(PUBLIC_DIR, ref.src);
      } catch (err) {
        errors.push(`${ref.field}: ${err.message}`);
        missingAssets.push(ref);
        continue;
      }
      if (!fs.existsSync(absAsset)) {
        missingAssets.push(ref);
        errors.push(`Missing asset for ${ref.field}: public/${ref.src}`);
      }
    }

    if (mode === "video") {
      const narrationSrc = episode.audio?.narrationSrc;
      if (narrationSrc) {
        try {
          const absAudio = resolveWithin(
            PUBLIC_DIR,
            narrationSrc.replace(/^\/+/, ""),
          );
          if (fs.existsSync(absAudio)) {
            audioDurationSeconds = probeAudioDurationSeconds(absAudio);
            if (audioDurationSeconds !== null) {
              const expectedMs = Math.ceil(audioDurationSeconds * 1000);
              if (Math.abs(expectedMs - episode.durationMs) > 250) {
                warnings.push(
                  `durationMs (${episode.durationMs}ms) differs from probed narration (${expectedMs}ms); render will derive duration from actual audio.`,
                );
              }
            }
          }
        } catch {
          // already recorded above
        }
      } else if (requireNarration) {
        errors.push(
          "audio.narrationSrc is not set, but narration is required for this run.",
        );
      } else {
        warnings.push(
          "No audio.narrationSrc configured (visual/BGM-only preview mode).",
        );
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    paths,
    episode,
    prompt,
    sources,
    manifest,
    referencedAssets,
    missingAssets,
    audioDurationSeconds,
  };
}

/**
 * Resolves output path without overwriting prior renders by default.
 * Uses `out/<id>/revisions/<label>/<filename>` when revising or when target exists.
 */
export function resolveOutputTarget(
  baseOutDir,
  filename,
  { revision, overwrite = false } = {},
) {
  fs.mkdirSync(baseOutDir, { recursive: true });

  if (revision) {
    if (!REVISION_REGEX.test(revision)) {
      throw new Error(
        `Invalid revision label "${revision}". Use ASCII letters, digits, dots, underscores, or hyphens.`,
      );
    }
    const revDir = resolveWithin(baseOutDir, "revisions", revision);
    fs.mkdirSync(revDir, { recursive: true });
    const target = resolveWithin(revDir, filename);
    if (fs.existsSync(target) && !overwrite) {
      throw new Error(
        `Revision output already exists: ${target}. Choose a new --revision label or pass --overwrite explicitly.`,
      );
    }
    return {
      outputDir: revDir,
      outputPath: target,
      isRevision: true,
      revisionLabel: revision,
    };
  }

  const primary = resolveWithin(baseOutDir, filename);
  if (!fs.existsSync(primary) || overwrite) {
    return {
      outputDir: baseOutDir,
      outputPath: primary,
      isRevision: false,
      revisionLabel: null,
    };
  }

  // Non-destructive auto-versioning when file already exists and --overwrite is not set
  // Primary render is v001 (`out/<id>/video.mp4`), subsequent revisions start at `revisions/v002/`
  const revisionsRoot = resolveWithin(baseOutDir, "revisions");
  fs.mkdirSync(revisionsRoot, { recursive: true });
  for (let n = 2; n <= 999; n++) {
    const label = `v${String(n).padStart(3, "0")}`;
    const revDir = resolveWithin(revisionsRoot, label);
    const candidate = resolveWithin(revDir, filename);
    if (!fs.existsSync(candidate)) {
      fs.mkdirSync(revDir, { recursive: true });
      return {
        outputDir: revDir,
        outputPath: candidate,
        isRevision: true,
        revisionLabel: label,
      };
    }
  }
  throw new Error(`Exceeded revision limit in ${revisionsRoot}`);
}

/**
 * Records the latest successful revision metadata in `out/<id>/latest-revision.json`.
 */
export function recordLatestRevision(baseOutDir, record) {
  fs.mkdirSync(baseOutDir, { recursive: true });
  const latestPath = resolveWithin(baseOutDir, "latest-revision.json");
  let history = [];
  if (fs.existsSync(latestPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(latestPath, "utf8"));
      if (Array.isArray(prev.history)) {
        history = prev.history;
      }
    } catch {
      // ignore corrupted history and rebuild
    }
  }
  const entry = {
    ...record,
    recordedAt: new Date().toISOString(),
  };
  history.push(entry);
  const payload = {
    schemaVersion: "1.0.0",
    latest: entry,
    history,
  };
  fs.writeFileSync(latestPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  return latestPath;
}

export function formatSrtTimestamp(ms) {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const milli = clamped % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(milli).padStart(3, "0")}`;
}

export function writeSrtFromCaptions(captions, outPath) {
  if (!Array.isArray(captions) || captions.length === 0) return false;
  const content = captions
    .map(
      (g, idx) =>
        `${g.id ?? idx + 1}\n${formatSrtTimestamp(g.startMs)} --> ${formatSrtTimestamp(g.endMs)}\n${g.text}\n`,
    )
    .join("\n");
  fs.writeFileSync(outPath, content, "utf8");
  return true;
}

export function writeCreditsFromEpisode(episodeId, sources, manifest, outPath) {
  const lines = [
    `The United Indo — Episode Credits`,
    `Episode ID: ${episodeId}`,
    `Generated: ${new Date().toISOString()}`,
    "",
  ];

  const sourceList = Array.isArray(sources?.sources) ? sources.sources : [];
  if (sourceList.length > 0) {
    lines.push("Editorial Sources:");
    for (const s of sourceList) {
      const label = s.name || s.publisher || s.title || "Source";
      const url = s.url ? ` — ${s.url}` : "";
      const date = s.date ? ` (${s.date})` : "";
      lines.push(`- ${label}${date}${url}`);
    }
    lines.push("");
  }

  const assets = Array.isArray(manifest?.assets) ? manifest.assets : [];
  if (assets.length > 0) {
    lines.push("Media & Asset Attribution:");
    for (const a of assets) {
      const credit = a.creatorCredit || "Credit pending verification";
      const license = a.usagePermission ? ` [${a.usagePermission}]` : "";
      const srcUrl = a.sourcePageUrl ? ` — ${a.sourcePageUrl}` : "";
      lines.push(`- ${a.path}: ${credit}${license}${srcUrl}`);
    }
    lines.push("");
  }

  if (sourceList.length === 0 && assets.length === 0) {
    lines.push(
      "No external editorial sources or asset credits recorded in sources.json / asset-manifest.json.",
    );
    lines.push("");
  }

  fs.writeFileSync(outPath, lines.join("\n"), "utf8");
  return true;
}

export function runRemotionCli(args) {
  const cliPath = findRemotionCli();
  const res = cp.spawnSync(process.execPath, [cliPath, ...args], {
    cwd: PROJECT_ROOT,
    stdio: "inherit",
  });
  if (res.error) {
    throw res.error;
  }
  if (res.status !== 0) {
    throw new Error(`Remotion CLI exited with status ${res.status}`);
  }
}
