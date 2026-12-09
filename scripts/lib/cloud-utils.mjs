import cp from "child_process";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  PROJECT_ROOT,
  PUBLIC_DIR,
  resolveWithin,
} from "./episode-utils.mjs";

export const DEFAULT_REPO = "dodepersie/the-united-indo";
export const WORKFLOW_FILE = "render-video.yml";
export const CLOUD_DIR = path.join(PROJECT_ROOT, ".cloud");
export const CLOUD_RUNS_DIR = path.join(CLOUD_DIR, "runs");
export const CLOUD_DOWNLOADS_DIR = path.join(CLOUD_DIR, "downloads");
export const MAX_SAFE_GIT_OBJECT_BYTES = 25 * 1024 * 1024; // 25 MB warning/guard

export function toPosixPath(p) {
  return p.split(path.sep).join("/");
}

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function sha256File(absPath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(absPath));
  return hash.digest("hex");
}

export function readPngDimensions(absPath) {
  if (!fs.existsSync(absPath)) return null;
  const fd = fs.openSync(absPath, "r");
  try {
    const buf = Buffer.alloc(24);
    const bytesRead = fs.readSync(fd, buf, 0, 24, 0);
    if (bytesRead < 24) return null;
    // PNG magic signature: 89 50 4E 47 0D 0A 1A 0A
    if (
      buf[0] !== 0x89 ||
      buf[1] !== 0x50 ||
      buf[2] !== 0x4e ||
      buf[3] !== 0x47
    ) {
      return null;
    }
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  } finally {
    fs.closeSync(fd);
  }
}

export function runGit(args, { allowFailure = false } = {}) {
  const res = cp.spawnSync("git", args, {
    cwd: PROJECT_ROOT,
    encoding: "utf8",
  });
  if (res.error) {
    if (allowFailure) return { ok: false, stdout: "", stderr: res.error.message, status: -1 };
    throw res.error;
  }
  if (res.status !== 0 && !allowFailure) {
    throw new Error(
      `git ${args.join(" ")} failed (exit ${res.status}): ${(res.stderr || res.stdout || "").trim()}`,
    );
  }
  return {
    ok: res.status === 0,
    stdout: (res.stdout || "").trim(),
    stderr: (res.stderr || "").trim(),
    status: res.status,
  };
}

export function runGh(args, { inherit = false, allowFailure = false } = {}) {
  const res = cp.spawnSync("gh", args, {
    cwd: PROJECT_ROOT,
    encoding: "utf8",
    stdio: inherit ? "inherit" : "pipe",
  });
  if (res.error) {
    if (res.error.code === "ENOENT") {
      throw new Error(
        "GitHub CLI (`gh`) is not installed or not in PATH. Install from https://cli.github.com/ and run `gh auth login`.",
      );
    }
    if (allowFailure) {
      return { ok: false, stdout: "", stderr: res.error.message, status: -1 };
    }
    throw res.error;
  }
  if (res.status !== 0 && !allowFailure) {
    const detail = (res.stderr || res.stdout || "").trim();
    throw new Error(`gh ${args.join(" ")} failed (exit ${res.status})${detail ? `: ${detail}` : ""}`);
  }
  return {
    ok: res.status === 0,
    stdout: (res.stdout || "").trim(),
    stderr: (res.stderr || "").trim(),
    status: res.status,
  };
}

export function runGhJson(args) {
  const res = runGh(args);
  try {
    return JSON.parse(res.stdout);
  } catch (err) {
    throw new Error(
      `Failed to parse JSON from \`gh ${args.join(" ")}\`: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

export function ensureGhAuthenticated() {
  const res = runGh(["auth", "status"], { allowFailure: true });
  if (!res.ok) {
    throw new Error(
      `GitHub CLI is not authenticated. Run \`gh auth login\` first (no fallback to local rendering).\nDetails: ${res.stderr || res.stdout}`,
    );
  }
}

export function resolveRepo(explicitRepo) {
  if (typeof explicitRepo === "string" && explicitRepo.trim()) {
    const cleaned = explicitRepo.trim();
    if (!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(cleaned)) {
      throw new Error(`Invalid --repo format "${cleaned}". Expected owner/repo.`);
    }
    return cleaned;
  }
  const remote = runGit(["remote", "get-url", "origin"], { allowFailure: true });
  if (remote.ok && remote.stdout) {
    const m = remote.stdout.match(/github\.com[:/]([^/]+\/[^/.]+?)(?:\.git)?$/i);
    if (m) return m[1];
  }
  return DEFAULT_REPO;
}

/**
 * Checks Git safety before cloud submission:
 * - Blocks accidentally staged ignored/sensitive directories
 * - Warns/blocks oversized staged files (> 25 MB)
 */
export function checkGitSafety() {
  const warnings = [];
  const errors = [];

  const staged = runGit(["diff", "--cached", "--name-only"], { allowFailure: true });
  if (staged.ok && staged.stdout) {
    const stagedFiles = staged.stdout.split(/\r?\n/).filter(Boolean);
    const forbiddenPrefixes = [
      ".cloud/",
      ".render-cache/",
      "out/",
      "public/episodes/",
      "public/downloads/",
      "public/generated/",
      "whisper.cpp/",
    ];
    for (const rel of stagedFiles) {
      const posix = rel.replace(/\\/g, "/");
      if (
        forbiddenPrefixes.some((p) => posix.startsWith(p)) ||
        /^\.env(\..+)?$/i.test(posix) && posix !== ".env.example" ||
        /\.bin$/i.test(posix)
      ) {
        errors.push(`Forbidden or ignored file is staged in Git index: ${posix}`);
      }
      const abs = path.join(PROJECT_ROOT, rel);
      if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        const size = fs.statSync(abs).size;
        if (size > MAX_SAFE_GIT_OBJECT_BYTES) {
          errors.push(
            `Oversized staged file (${formatBytes(size)} > ${formatBytes(MAX_SAFE_GIT_OBJECT_BYTES)}): ${posix}`,
          );
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}

/**
 * Resolves the exact remotely available commit SHA and workflow dispatch ref.
 * Never automatically commits or pushes local changes.
 */
export function resolveRemoteSourceCommit(repo, explicitRef) {
  const currentBranch =
    runGit(["branch", "--show-current"], { allowFailure: true }).stdout || "main";
  const localHead = runGit(["rev-parse", "HEAD"], { allowFailure: true }).stdout;

  if (typeof explicitRef === "string" && explicitRef.trim()) {
    const ref = explicitRef.trim();
    const commit = runGhJson(["api", `repos/${repo}/commits/${encodeURIComponent(ref)}`]);
    return {
      sourceSha: commit.sha,
      dispatchRef: /^[0-9a-f]{40}$/i.test(ref) ? currentBranch : ref,
      matchesLocalHead: Boolean(localHead && commit.sha === localHead),
    };
  }

  if (localHead) {
    const check = runGh(
      ["api", `repos/${repo}/commits/${localHead}`, "--jq", ".sha"],
      { allowFailure: true },
    );
    if (check.ok && check.stdout === localHead) {
      return {
        sourceSha: localHead,
        dispatchRef: currentBranch,
        matchesLocalHead: true,
      };
    }
  }

  throw new Error(
    `Local HEAD (${localHead ? localHead.slice(0, 7) : "unknown"}) is not available on remote ${repo}.\n` +
      `GitHub Actions requires an exact remotely available source commit.\n` +
      `Push your tracked code/workflow changes manually (never auto-pushed), or pass --ref <remote-branch-or-sha> explicitly.`,
  );
}

function collectFilesRecursively(rootDir, baseDir = rootDir) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const abs = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursively(abs, baseDir));
    } else if (entry.isFile()) {
      results.push(abs);
    }
  }
  return results;
}

function isTrackedInGit(relPosixPath) {
  const res = runGit(["ls-files", "--error-unmatch", relPosixPath], {
    allowFailure: true,
  });
  return res.ok;
}

export function getPersistentCacheTag(episodeId) {
  return `render-cache-${episodeId}`;
}

export function createZipArchive(stagingDir, outputZipPath) {
  fs.mkdirSync(path.dirname(outputZipPath), { recursive: true });
  if (fs.existsSync(outputZipPath)) {
    fs.unlinkSync(outputZipPath);
  }

  if (process.platform === "win32") {
    // Windows 10/11 includes bsdtar (`tar.exe`), which writes POSIX forward-slash ZIP entries compatible with Linux `unzip`
    const tarRes = cp.spawnSync(
      "tar",
      ["-a", "-c", "-f", outputZipPath, "-C", stagingDir, "."],
      { cwd: PROJECT_ROOT, encoding: "utf8" },
    );
    if (!tarRes.error && tarRes.status === 0 && fs.existsSync(outputZipPath)) {
      return;
    }
    throw new Error(
      `Failed to create ZIP archive with tar: ${(tarRes.stderr || tarRes.stdout || tarRes.error?.message || "").trim()}`,
    );
  }

  const zipRes = cp.spawnSync("zip", ["-r", "-q", outputZipPath, "."], {
    cwd: stagingDir,
    encoding: "utf8",
  });
  if (!zipRes.error && zipRes.status === 0 && fs.existsSync(outputZipPath)) {
    return;
  }

  // Fallback to Python zipfile on Linux/macOS if `zip` binary is absent
  const pyRes = cp.spawnSync(
    "python3",
    [
      "-c",
      "import os, sys, zipfile\nsrc, out = sys.argv[1], sys.argv[2]\nwith zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zf:\n for r, _, fs in os.walk(src):\n  for f in fs:\n   p = os.path.join(r, f)\n   zf.write(p, os.path.relpath(p, src))\n",
      stagingDir,
      outputZipPath,
    ],
    { cwd: PROJECT_ROOT, encoding: "utf8" },
  );
  if (!pyRes.error && pyRes.status === 0 && fs.existsSync(outputZipPath)) {
    return;
  }

  throw new Error(
    `Failed to create ZIP archive. Ensure 'zip' or 'python3' is installed.`,
  );
}

/**
 * Packages episode metadata, episode media, any untracked referenced public assets,
 * and a SHA-256 manifest into `.cloud/runs/<jobId>/episode-bundle.zip`.
 */
export function createEpisodeBundle({
  episodeId,
  jobId,
  sourceSha,
  validation,
}) {
  const jobDir = resolveWithin(CLOUD_RUNS_DIR, jobId);
  const stagingDir = path.join(jobDir, "staging");
  const zipPath = path.join(jobDir, "episode-bundle.zip");

  fs.rmSync(stagingDir, { recursive: true, force: true });
  fs.mkdirSync(stagingDir, { recursive: true });

  const fileMap = new Map(); // relPosix -> absSourcePath

  const addAbsFile = (absPath) => {
    const rel = toPosixPath(path.relative(PROJECT_ROOT, absPath));
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error(`Refusing to package file outside project root: ${absPath}`);
    }
    fileMap.set(rel, absPath);
  };

  // 1. Episode metadata JSONs (`episodes/<id>/*`)
  for (const abs of collectFilesRecursively(validation.paths.episodeDir)) {
    addAbsFile(abs);
  }

  // 2. Episode isolated media (`public/episodes/<id>/**`)
  for (const abs of collectFilesRecursively(validation.paths.publicEpisodeDir)) {
    addAbsFile(abs);
  }

  // 3. Any referenced local asset in `public/` that is NOT tracked in Git (e.g., legacy or untracked assets)
  for (const ref of validation.referencedAssets || []) {
    const abs = resolveWithin(PUBLIC_DIR, ref.src);
    if (!fs.existsSync(abs)) continue;
    const relPosix = toPosixPath(path.relative(PROJECT_ROOT, abs));
    if (!fileMap.has(relPosix) && !isTrackedInGit(relPosix)) {
      addAbsFile(abs);
    }
  }

  const manifestEntries = [];
  let totalRawBytes = 0;

  for (const [relPosix, absSource] of [...fileMap.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    const dest = path.join(stagingDir, ...relPosix.split("/"));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(absSource, dest);
    const stat = fs.statSync(absSource);
    totalRawBytes += stat.size;
    manifestEntries.push({
      path: relPosix,
      size: stat.size,
      sha256: sha256File(absSource),
    });
  }

  const manifest = {
    schemaVersion: "1.0.0",
    jobId,
    episodeId,
    sourceSha,
    createdAt: new Date().toISOString(),
    fileCount: manifestEntries.length,
    totalRawBytes,
    files: manifestEntries,
  };

  const manifestDest = path.join(stagingDir, ".cloud", "bundle-manifest.json");
  fs.mkdirSync(path.dirname(manifestDest), { recursive: true });
  fs.writeFileSync(manifestDest, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  createZipArchive(stagingDir, zipPath);
  fs.rmSync(stagingDir, { recursive: true, force: true });

  const zipSize = fs.statSync(zipPath).size;
  return {
    jobDir,
    zipPath,
    zipSize,
    manifest,
  };
}

export function getRunStatePath(runId) {
  const safeId = String(runId).trim();
  if (!/^[0-9]+$/.test(safeId)) {
    throw new Error(`Invalid GitHub Actions run ID "${runId}". Expected digits only.`);
  }
  return resolveWithin(CLOUD_RUNS_DIR, `run-${safeId}.json`);
}

export function saveRunState(runId, data) {
  fs.mkdirSync(CLOUD_RUNS_DIR, { recursive: true });
  const statePath = getRunStatePath(runId);
  fs.writeFileSync(statePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  return statePath;
}

export function loadRunState(runId) {
  const statePath = getRunStatePath(runId);
  if (!fs.existsSync(statePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(statePath, "utf8"));
  } catch {
    return null;
  }
}

export function sleepMs(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
