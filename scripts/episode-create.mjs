import fs from "fs";
import path from "path";
import {
  PRESETS_DIR,
  TEMPLATES_DIR,
  getEpisodePaths,
  parseCliArgs,
} from "./lib/episode-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

try {
  const paths = getEpisodePaths(flags.id);

  if (fs.existsSync(paths.episodeDir)) {
    throw new Error(
      `Episode already exists: episodes/${paths.id}. Use a distinct --id for new content or revise the existing episode explicitly.`,
    );
  }

  const nowIso = new Date().toISOString();
  const datePrefix = paths.id.slice(0, 10);
  const topicType =
    typeof flags.topic === "string" && flags.topic.trim()
      ? flags.topic.trim()
      : typeof flags.preset === "string" && flags.preset.trim()
        ? flags.preset.trim()
        : "news-story";

  const fps = flags.fps !== undefined ? Number(flags.fps) : 120;
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new Error(`Invalid --fps value: ${flags.fps}`);
  }

  const projectTitle =
    typeof flags.title === "string" && flags.title.trim()
      ? flags.title.trim()
      : `The United Indo — ${paths.id}`;

  let baseEpisode;
  if (typeof flags.preset === "string" && flags.preset.trim()) {
    const presetFile = path.join(PRESETS_DIR, `${flags.preset.trim()}.json`);
    if (!fs.existsSync(presetFile)) {
      const available = fs
        .readdirSync(PRESETS_DIR)
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.replace(/\.json$/, ""));
      throw new Error(
        `Unknown preset "${flags.preset}". Available presets: ${available.join(", ")}`,
      );
    }
    baseEpisode = JSON.parse(fs.readFileSync(presetFile, "utf8"));
  } else {
    baseEpisode = JSON.parse(
      fs.readFileSync(path.join(TEMPLATES_DIR, "episode.template.json"), "utf8"),
    );
  }

  const episodeConfig = {
    ...baseEpisode,
    schemaVersion: "1.0.0",
    episodeId: paths.id,
    topicType,
    status: "draft",
    createdAt: nowIso,
    updatedAt: nowIso,
    fps,
    projectTitle,
  };

  if (Array.isArray(episodeConfig.scenes)) {
    episodeConfig.scenes = episodeConfig.scenes.map((sc) =>
      sc.dateLabel === "__DATE_LABEL__" ? { ...sc, dateLabel: datePrefix } : sc,
    );
  }

  const fillTemplate = (filename) => {
    const raw = fs.readFileSync(path.join(TEMPLATES_DIR, filename), "utf8");
    return JSON.parse(
      raw
        .replaceAll("__EPISODE_ID__", paths.id)
        .replaceAll("__TOPIC_TYPE__", topicType)
        .replaceAll("__TIMESTAMP__", nowIso)
        .replaceAll("__PROJECT_TITLE__", projectTitle)
        .replaceAll("__DATE_LABEL__", datePrefix),
    );
  };

  const promptData = fillTemplate("production-prompt.template.json");
  const sourcesData = fillTemplate("sources.template.json");
  const manifestData = fillTemplate("asset-manifest.template.json");

  fs.mkdirSync(paths.episodeDir, { recursive: true });
  fs.mkdirSync(paths.publicImagesDir, { recursive: true });
  fs.mkdirSync(paths.publicLogosDir, { recursive: true });
  fs.mkdirSync(paths.publicAudioDir, { recursive: true });

  fs.writeFileSync(
    paths.episodeJson,
    JSON.stringify(episodeConfig, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    paths.promptJson,
    JSON.stringify(promptData, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    paths.sourcesJson,
    JSON.stringify(sourcesData, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    paths.manifestJson,
    JSON.stringify(manifestData, null, 2) + "\n",
    "utf8",
  );

  console.log(`Created isolated episode: ${paths.id}`);
  console.log(`  Metadata : episodes/${paths.id}/`);
  console.log(`  Assets   : public/episodes/${paths.id}/`);
  console.log(`  FPS      : ${fps}`);
  console.log(`  Next     : npm run episode:validate -- --id ${paths.id}`);
} catch (err) {
  console.error(
    `[episode:create] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
