import fs from "fs";
import path from "path";

const projectRoot = process.cwd();
const presetName = process.argv[2];
const presetsDir = path.join(projectRoot, "presets");

const available = fs
  .readdirSync(presetsDir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""));

if (!presetName || !available.includes(presetName)) {
  console.log("Gunakan preset yang tersedia:");
  for (const name of available) {
    console.log(`  npm run preset -- ${name}`);
  }
  process.exit(presetName ? 1 : 0);
}

const src = path.join(presetsDir, `${presetName}.json`);
const dest = path.join(projectRoot, "video-data.json");
fs.copyFileSync(src, dest);
console.log(`Active video-data.json diganti ke preset: ${presetName}`);
