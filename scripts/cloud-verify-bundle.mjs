import fs from "fs";
import path from "path";
import {
  PROJECT_ROOT,
  assertValidEpisodeId,
  parseCliArgs,
  resolveWithin,
} from "./lib/episode-utils.mjs";
import { formatBytes, sha256File } from "./lib/cloud-utils.mjs";

const { flags } = parseCliArgs(process.argv.slice(2));

try {
  const episodeId = assertValidEpisodeId(flags.id);
  const manifestRel =
    typeof flags.manifest === "string" && flags.manifest.trim()
      ? flags.manifest.trim()
      : ".cloud/bundle-manifest.json";
  const manifestPath = path.isAbsolute(manifestRel)
    ? manifestRel
    : resolveWithin(PROJECT_ROOT, manifestRel);

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Bundle manifest not found: ${manifestPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (manifest.episodeId !== episodeId) {
    throw new Error(
      `Bundle manifest episodeId ("${manifest.episodeId}") does not match requested episode "${episodeId}".`,
    );
  }

  if (!Array.isArray(manifest.files) || manifest.files.length === 0) {
    throw new Error("Bundle manifest contains no files.");
  }

  let verifiedCount = 0;
  let totalBytes = 0;

  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== "string" || typeof entry.sha256 !== "string") {
      throw new Error(`Malformed manifest entry: ${JSON.stringify(entry)}`);
    }
    const absPath = resolveWithin(PROJECT_ROOT, entry.path);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing extracted bundle file: ${entry.path}`);
    }
    const actualHash = sha256File(absPath);
    if (actualHash !== entry.sha256) {
      throw new Error(
        `SHA-256 mismatch for ${entry.path}: expected ${entry.sha256}, got ${actualHash}`,
      );
    }
    totalBytes += fs.statSync(absPath).size;
    verifiedCount++;
  }

  console.log(
    `Bundle verified: ${verifiedCount} file(s), ${formatBytes(totalBytes)} for episode "${episodeId}" (job: ${manifest.jobId || "n/a"}).`,
  );
} catch (err) {
  console.error(
    `[cloud:verify-bundle] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
