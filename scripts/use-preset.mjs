import cp from "child_process";
import fs from "fs";
import path from "path";
import {
  PRESETS_DIR,
  PROJECT_ROOT,
  parseCliArgs,
} from "./lib/episode-utils.mjs";

const { flags, positional } = parseCliArgs(process.argv.slice(2));
const presetName =
  typeof flags.preset === "string" && flags.preset.trim()
    ? flags.preset.trim()
    : positional[0];

const available = fs
  .readdirSync(PRESETS_DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""));

if (!presetName || !available.includes(presetName)) {
  console.log("Available presets (isolated per-episode workflow):");
  for (const name of available) {
    console.log(
      `  npm run episode:create -- --id YYYY-MM-DD-topic-slug --preset ${name}`,
    );
  }
  process.exit(presetName ? 1 : 0);
}

if (typeof flags.id !== "string" || !flags.id.trim()) {
  console.error(
    `[preset] Root video-data.json has been retired to prevent overwriting previous episodes.\n` +
      `Create an isolated episode from preset "${presetName}" instead:\n` +
      `  npm run episode:create -- --id YYYY-MM-DD-topic-slug --preset ${presetName}`,
  );
  process.exit(1);
}

const createScript = path.join(PROJECT_ROOT, "scripts", "episode-create.mjs");
const createArgs = [createScript, "--id", flags.id.trim(), "--preset", presetName];
if (typeof flags.title === "string" && flags.title.trim()) {
  createArgs.push("--title", flags.title.trim());
}
if (flags.fps !== undefined) {
  createArgs.push("--fps", String(flags.fps));
}

const res = cp.spawnSync(process.execPath, createArgs, {
  cwd: PROJECT_ROOT,
  stdio: "inherit",
});
process.exit(res.status ?? 1);
