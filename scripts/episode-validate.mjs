import { parseCliArgs, validateEpisode } from "./lib/episode-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

const mode = typeof flags.mode === "string" ? flags.mode : "video";
const requireNarration = Boolean(flags["require-narration"]);

const result = validateEpisode(flags.id, { mode, requireNarration });

console.log(`Episode Validation: ${result.paths?.id ?? String(flags.id ?? "(missing)")}`);
console.log(`  Mode                 : ${mode}`);
console.log(`  Checked local assets : ${result.referencedAssets.length}`);
if (result.audioDurationSeconds !== null) {
  console.log(
    `  Probed narration     : ${result.audioDurationSeconds.toFixed(3)}s`,
  );
}

if (result.warnings.length > 0) {
  console.log(`  Warnings (${result.warnings.length}):`);
  for (const w of result.warnings) {
    console.log(`    [WARN] ${w}`);
  }
}

if (!result.ok) {
  console.error(`  Errors (${result.errors.length}):`);
  for (const e of result.errors) {
    console.error(`    [ERR]  ${e}`);
  }
  process.exit(1);
}

console.log("  Result               : VALID");
