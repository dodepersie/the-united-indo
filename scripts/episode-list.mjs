import fs from "fs";
import path from "path";
import {
  EPISODES_DIR,
  OUT_DIR,
  PUBLIC_EPISODES_DIR,
  parseCliArgs,
} from "./lib/episode-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));
const asJson = Boolean(flags.json);

if (!fs.existsSync(EPISODES_DIR)) {
  console.log(
    asJson
      ? "[]"
      : "No episodes found (episodes/ directory does not exist yet).",
  );
  process.exit(0);
}

const entries = fs
  .readdirSync(EPISODES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const rows = entries.map((id) => {
  const epJsonPath = path.join(EPISODES_DIR, id, "episode.json");
  let config = null;
  let parseError = null;
  if (fs.existsSync(epJsonPath)) {
    try {
      config = JSON.parse(fs.readFileSync(epJsonPath, "utf8"));
    } catch (err) {
      parseError = err instanceof Error ? err.message : String(err);
    }
  } else {
    parseError = "missing episode.json";
  }

  const publicDir = path.join(PUBLIC_EPISODES_DIR, id);
  const outDir = path.join(OUT_DIR, id);

  return {
    id,
    title: config?.projectTitle ?? "(invalid)",
    topicType: config?.topicType ?? "unknown",
    status: parseError ? "error" : (config?.status ?? "unknown"),
    fps: config?.fps ?? null,
    durationSec:
      typeof config?.durationMs === "number"
        ? Number((config.durationMs / 1000).toFixed(2))
        : null,
    hasNarration: Boolean(config?.audio?.narrationSrc),
    hasPublicFolder: fs.existsSync(publicDir),
    outputs: {
      video: fs.existsSync(path.join(outDir, "video.mp4")),
      thumbnail: fs.existsSync(path.join(outDir, "thumbnail.png")),
      poster: fs.existsSync(path.join(outDir, "poster.png")),
    },
    error: parseError,
  };
});

if (asJson) {
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

if (rows.length === 0) {
  console.log("No episodes found in episodes/.");
  console.log(
    "Create one with: npm run episode:create -- --id YYYY-MM-DD-topic-slug",
  );
  process.exit(0);
}

console.log(`Episodes (${rows.length}):`);
for (const r of rows) {
  const outs = [
    r.outputs.video ? "video.mp4" : null,
    r.outputs.thumbnail ? "thumbnail.png" : null,
    r.outputs.poster ? "poster.png" : null,
  ].filter(Boolean);
  const outSummary = outs.length > 0 ? outs.join(", ") : "none";
  const dur = r.durationSec !== null ? `${r.durationSec}s` : "?";
  const fps = r.fps !== null ? `${r.fps}fps` : "?";
  console.log(
    `  - ${r.id} [${r.status}] | ${r.topicType} | ${fps} | ${dur} | narration: ${r.hasNarration ? "yes" : "no"} | outputs: ${outSummary}`,
  );
  if (r.error) {
    console.log(`      ERROR: ${r.error}`);
  }
}
