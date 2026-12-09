import cp from "child_process";
import fs from "fs";
import path from "path";
import {
  PROJECT_ROOT,
  assertValidEpisodeId,
  parseCliArgs,
  resolveWithin,
} from "./lib/episode-utils.mjs";
import {
  CLOUD_DIR,
  createZipArchive,
  ensureGhAuthenticated,
  formatBytes,
  getPersistentCacheTag,
  resolveRepo,
  runGh,
  sha256File,
  toPosixPath,
} from "./lib/cloud-utils.mjs";
import { getCachePaths } from "./lib/incremental-utils.mjs";

const { flags, positional } = parseCliArgs(process.argv.slice(2));
const action = (positional[0] || flags.action || "pull").toLowerCase();

function listFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(abs));
    else if (entry.isFile()) out.push(abs);
  }
  return out.sort();
}

function extractZipArchive(zipPath, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  if (process.platform === "win32") {
    const res = cp.spawnSync("tar", ["-x", "-f", zipPath, "-C", destDir], {
      cwd: PROJECT_ROOT,
      encoding: "utf8",
    });
    if (res.status !== 0) {
      throw new Error(`Failed to extract ZIP with tar: ${res.stderr || res.stdout}`);
    }
    return;
  }
  const res = cp.spawnSync("unzip", ["-o", zipPath, "-d", destDir], {
    cwd: PROJECT_ROOT,
    encoding: "utf8",
  });
  if (res.status !== 0) {
    throw new Error(`Failed to extract ZIP with unzip: ${res.stderr || res.stdout}`);
  }
}

try {
  const episodeId = assertValidEpisodeId(flags.id);
  const cachePaths = getCachePaths(episodeId);
  const tag =
    typeof flags.tag === "string" && flags.tag.trim()
      ? flags.tag.trim()
      : getPersistentCacheTag(episodeId);
  const repo = resolveRepo(flags.repo);
  const required = Boolean(flags.required);

  // In GitHub Actions GH_TOKEN is injected via env; locally require `gh auth status`
  if (!process.env.GH_TOKEN && !process.env.GITHUB_TOKEN) {
    ensureGhAuthenticated();
  }

  if (action === "pull") {
    const dlDir = resolveWithin(CLOUD_DIR, "cache-download", episodeId);
    fs.rmSync(dlDir, { recursive: true, force: true });
    fs.mkdirSync(dlDir, { recursive: true });

    console.log(
      `Checking persistent private Release cache "${tag}" in ${repo}...`,
    );
    const dl = runGh(
      [
        "release",
        "download",
        tag,
        "--repo",
        repo,
        "--pattern",
        "render-cache-bundle.zip",
        "--dir",
        dlDir,
      ],
      { allowFailure: true },
    );

    const zipPath = path.join(dlDir, "render-cache-bundle.zip");
    if (!dl.ok || !fs.existsSync(zipPath)) {
      if (required) {
        throw new Error(
          `Required persistent render cache "${tag}" was not found in ${repo}.\n` +
            `Never silently falling back to a full render. Run a baseline FULL render first to populate "${tag}".`,
        );
      }
      console.log(
        `  No existing persistent cache found at "${tag}" (this is expected before the first baseline render).`,
      );
      process.exit(0);
    }

    const zipSize = fs.statSync(zipPath).size;
    extractZipArchive(zipPath, PROJECT_ROOT);

    const bundleManifestPath = path.join(
      cachePaths.cacheDir,
      "cache-bundle-manifest.json",
    );
    if (!fs.existsSync(bundleManifestPath)) {
      throw new Error(`Missing cache-bundle-manifest.json in downloaded cache "${tag}".`);
    }
    const bundleManifest = JSON.parse(
      fs.readFileSync(bundleManifestPath, "utf8"),
    );
    if (bundleManifest.episodeId !== episodeId) {
      throw new Error(
        `Cache bundle episodeId mismatch: expected "${episodeId}", got "${bundleManifest.episodeId}".`,
      );
    }

    let verifiedFiles = 0;
    let totalBytes = 0;
    for (const f of bundleManifest.files || []) {
      const abs = resolveWithin(PROJECT_ROOT, f.path);
      if (!fs.existsSync(abs)) {
        throw new Error(`Missing extracted cache file: ${f.path}`);
      }
      const actualSha = sha256File(abs);
      if (actualSha !== f.sha256) {
        throw new Error(
          `Cache checksum mismatch for ${f.path}: expected ${f.sha256}, got ${actualSha}`,
        );
      }
      verifiedFiles++;
      totalBytes += fs.statSync(abs).size;
    }

    fs.rmSync(dlDir, { recursive: true, force: true });
    console.log(
      `  [OK] Downloaded & verified persistent cache "${tag}": ${verifiedFiles} file(s), ${formatBytes(totalBytes)} (archive: ${formatBytes(zipSize)}).`,
    );
    process.exit(0);
  }

  if (action === "push") {
    if (!fs.existsSync(cachePaths.manifestPath)) {
      throw new Error(
        `No render cache found at ${cachePaths.manifestPath}. Nothing to upload.`,
      );
    }

    const files = listFiles(cachePaths.cacheDir).filter(
      (f) => path.basename(f) !== "cache-bundle-manifest.json",
    );
    const stagingDir = resolveWithin(CLOUD_DIR, "cache-upload", episodeId, "staging");
    const zipPath = resolveWithin(
      CLOUD_DIR,
      "cache-upload",
      episodeId,
      "render-cache-bundle.zip",
    );
    fs.rmSync(stagingDir, { recursive: true, force: true });
    fs.mkdirSync(stagingDir, { recursive: true });

    let totalBytes = 0;
    const entries = [];
    for (const abs of files) {
      const rel = toPosixPath(path.relative(PROJECT_ROOT, abs));
      const dest = path.join(stagingDir, ...rel.split("/"));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(abs, dest);
      const size = fs.statSync(abs).size;
      totalBytes += size;
      entries.push({ path: rel, size, sha256: sha256File(abs) });
    }

    const bundleManifest = {
      schemaVersion: "1.0.0",
      episodeId,
      updatedAt: new Date().toISOString(),
      fileCount: entries.length,
      totalBytes,
      files: entries,
    };
    const manifestRel = toPosixPath(
      path.relative(
        PROJECT_ROOT,
        path.join(cachePaths.cacheDir, "cache-bundle-manifest.json"),
      ),
    );
    const manifestDest = path.join(stagingDir, ...manifestRel.split("/"));
    fs.mkdirSync(path.dirname(manifestDest), { recursive: true });
    fs.writeFileSync(
      manifestDest,
      JSON.stringify(bundleManifest, null, 2) + "\n",
      "utf8",
    );

    createZipArchive(stagingDir, zipPath);
    fs.rmSync(stagingDir, { recursive: true, force: true });
    const zipSize = fs.statSync(zipPath).size;

    // Check if persistent Release tag already exists
    const exists = runGh(["release", "view", tag, "--repo", repo], {
      allowFailure: true,
    });
    if (exists.ok) {
      runGh([
        "release",
        "upload",
        tag,
        zipPath,
        "--repo",
        repo,
        "--clobber",
      ]);
    } else {
      runGh([
        "release",
        "create",
        tag,
        zipPath,
        "--repo",
        repo,
        "--prerelease",
        "--title",
        `Persistent Incremental Render Cache: ${episodeId}`,
        "--notes",
        `Persistent private segment cache for incremental revisions of ${episodeId}. Preserved across workflow runs (not deleted by cloud:cleanup).`,
      ]);
    }

    fs.unlinkSync(zipPath);
    console.log(
      `  [OK] Uploaded persistent cache "${tag}": ${entries.length} file(s), raw ${formatBytes(totalBytes)}, archive ${formatBytes(zipSize)}.`,
    );
    process.exit(0);
  }

  throw new Error(`Unknown action "${action}". Use "pull" or "push".`);
} catch (err) {
  console.error(
    `[cloud:cache-sync] Error: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
