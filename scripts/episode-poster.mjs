import fs from "fs";
import os from "os";
import path from "path";
import {
  parseCliArgs,
  resolveOutputTarget,
  runRemotionCli,
  validateEpisode,
  writeCreditsFromEpisode,
} from "./lib/episode-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));
let tempPropsPath = null;

try {
  const validation = validateEpisode(flags.id, {
    mode: "poster",
    requireNarration: false,
  });

  if (!validation.ok) {
    console.error(
      `[episode:poster] Validation failed for "${validation.paths?.id ?? flags.id}":`,
    );
    for (const err of validation.errors) {
      console.error(`  [ERR] ${err}`);
    }
    process.exit(1);
  }

  const compositionId =
    typeof flags.composition === "string" && flags.composition.trim()
      ? flags.composition.trim()
      : "InstagramPoster";

  const filename =
    typeof flags.filename === "string" && flags.filename.trim()
      ? flags.filename.trim()
      : "poster.png";

  const target = resolveOutputTarget(validation.paths.outDir, filename, {
    revision: typeof flags.revision === "string" ? flags.revision : undefined,
    overwrite: Boolean(flags.overwrite),
  });

  const propsPayload = {
    episodeId: validation.paths.id,
    config: validation.episode,
    showSafeGuides: Boolean(flags["show-safe-guides"]),
  };

  tempPropsPath = path.join(
    os.tmpdir(),
    `the-united-indo-poster-${validation.paths.id}-${Date.now()}.json`,
  );
  fs.writeFileSync(tempPropsPath, JSON.stringify(propsPayload), "utf8");

  const remotionArgs = [
    "still",
    compositionId,
    target.outputPath,
    `--props=${tempPropsPath}`,
    "--image-format=png",
  ];

  console.log(`Rendering 4:5 Instagram poster for "${validation.paths.id}"`);
  console.log(`  Composition : ${compositionId}`);
  console.log(
    `  Output      : ${target.outputPath}${target.isRevision ? ` (revision: ${target.revisionLabel})` : ""}`,
  );

  runRemotionCli(remotionArgs);

  const creditsPath = path.join(target.outputDir, "credits.txt");
  writeCreditsFromEpisode(
    validation.paths.id,
    validation.sources,
    validation.manifest,
    creditsPath,
  );
  console.log(`  Exported    : ${creditsPath}`);
  console.log(`Poster complete: ${target.outputPath}`);
} catch (err) {
  console.error(
    `[episode:poster] Error: ${err instanceof Error ? err.message : String(err)}`,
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
