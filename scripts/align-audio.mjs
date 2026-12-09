import cp from "child_process";
import fs from "fs";
import path from "path";
import {
  PROJECT_ROOT,
  findBundledBinary,
  getEpisodePaths,
  parseCliArgs,
} from "./lib/episode-utils.mjs";

const projectRoot = PROJECT_ROOT;
const { flags } = parseCliArgs(process.argv.slice(2));
const skipWhisper = Boolean(flags["skip-whisper"]);
const syncScenes = Boolean(flags["sync-scenes"]);
const episodeId = typeof flags.id === "string" ? flags.id : null;
if (!episodeId) {
  console.error(
    "[audio:align] Missing required --id <episode_id>.\n" +
      "Usage: npm run audio:align -- --id YYYY-MM-DD-topic-slug [--sync-scenes] [--skip-whisper]",
  );
  process.exit(1);
}
const episodePaths = getEpisodePaths(episodeId);

function findWhisperBinary() {
  const whisperDir = path.join(projectRoot, "whisper.cpp");
  const candidates = [
    path.join(whisperDir, "main.exe"),
    path.join(whisperDir, "main"),
    path.join(whisperDir, "build", "bin", "whisper-cli.exe"),
    path.join(whisperDir, "build", "bin", "whisper-cli"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return { exe: c, dir: whisperDir };
  }
  return null;
}

const defaultNarrationCandidates = episodePaths
  ? [
      `episodes/${episodePaths.id}/voiceover.mp3`,
      `episodes/${episodePaths.id}/voiceover.wav`,
      `episodes/${episodePaths.id}/voiceover.m4a`,
      `episodes/${episodePaths.id}/voiceover.aac`,
      `episodes/${episodePaths.id}/audio/narration.mp3`,
    ]
  : ["audio/narration.mp3"];

const narrationRel =
  typeof flags.audio === "string" && flags.audio.trim()
    ? flags.audio.trim().replace(/^\/+/, "")
    : (defaultNarrationCandidates.find((rel) =>
        fs.existsSync(path.join(projectRoot, "public", rel)),
      ) ?? defaultNarrationCandidates[0]);

const narrationPath = path.join(projectRoot, "public", narrationRel);
const tmpDir = path.join(projectRoot, ".tmp");
fs.mkdirSync(tmpDir, { recursive: true });
const wavPath = episodePaths
  ? path.join(tmpDir, `${episodePaths.id}-narration_16k.wav`)
  : path.join(projectRoot, "narration_16k.wav");
const whisperOutPrefix = episodePaths
  ? path.join(tmpDir, `${episodePaths.id}-whisper-out`)
  : path.join(projectRoot, "scripts", "whisper-out");
const whisperJsonPath = `${whisperOutPrefix}.json`;
const videoDataPath = episodePaths.episodeJson;
const alignmentOutPath = path.join(episodePaths.publicEpisodeDir, "alignment.json");
const captionsOutPath = path.join(episodePaths.publicEpisodeDir, "captions.json");
const srtOutDir = episodePaths.outDir;
const pronMap = JSON.parse(
  fs.readFileSync(
    path.join(projectRoot, "scripts", "pronunciation-map.json"),
    "utf8",
  ),
);

if (!fs.existsSync(narrationPath)) {
  console.error(
    `Narration file not found: ${narrationPath}\n` +
      (episodePaths
        ? `Taruh file voiceover di public/episodes/${episodePaths.id}/voiceover.mp3 lalu jalankan ulang: npm run audio:align -- --id ${episodePaths.id}`
        : `Taruh file voiceover MP3 di public/audio/narration.mp3 lalu jalankan ulang: npm run audio:align`),
  );
  process.exit(1);
}

// 1. Convert narration.mp3 -> 16kHz mono PCM WAV
const ffmpeg = findBundledBinary("ffmpeg");
console.log(`1. Converting ${narrationRel} -> narration_16k.wav via ${ffmpeg}`);
const r1 = cp.spawnSync(
  ffmpeg,
  [
    "-y",
    "-i",
    narrationPath,
    "-ar",
    "16000",
    "-ac",
    "1",
    "-c:a",
    "pcm_s16le",
    wavPath,
  ],
  { stdio: "inherit" },
);
if (r1.status !== 0) {
  throw new Error(`ffmpeg failed with status ${r1.status}`);
}

// 2. Run local whisper.cpp unless --skip-whisper
if (!skipWhisper) {
  const whisper = findWhisperBinary();
  if (!whisper) {
    console.error(
      "whisper.cpp belum terpasang di PC ini!\n" +
        "Jalankan sekali saja: npm run setup:whisper\n" +
        "Setelah itu jalankan ulang: npm run audio:align",
    );
    process.exit(1);
  }
  const modelCandidates = [
    path.join(whisper.dir, "ggml-small.bin"),
    path.join(whisper.dir, "models", "ggml-small.bin"),
    path.join(whisper.dir, "ggml-medium.bin"),
    path.join(whisper.dir, "models", "ggml-medium.bin"),
  ];
  const modelPath = modelCandidates.find((m) => fs.existsSync(m));
  if (!modelPath) {
    console.error(
      "Model Whisper belum ditemukan. Jalankan: npm run setup:whisper",
    );
    process.exit(1);
  }

  const promptFile = path.join(projectRoot, "public", "audio", "script.txt");
  const promptArgs = fs.existsSync(promptFile)
    ? ["--prompt", fs.readFileSync(promptFile, "utf8").trim()]
    : [];

  console.log("2. Running whisper.cpp (Indonesian + DTW token timestamps)...");
  const r2 = cp.spawnSync(
    whisper.exe,
    [
      "-m",
      modelPath,
      "-f",
      wavPath,
      "-l",
      "id",
      "-ojf",
      "-of",
      whisperOutPrefix,
      "-ml",
      "1",
      "-sow",
      "--dtw",
      "small",
      ...promptArgs,
    ],
    { cwd: whisper.dir, stdio: "inherit" },
  );
  if (r2.status !== 0) {
    throw new Error(`whisper.cpp failed with status ${r2.status}`);
  }
}

// 3. Read 16kHz PCM WAV -> measure exact duration & 10ms RMS energy
const wavBuf = fs.readFileSync(wavPath);
let dataOffset = 44;
let dataSize = wavBuf.length - 44;
for (let i = 12; i < Math.min(wavBuf.length - 8, 512); i++) {
  if (
    wavBuf[i] === 0x64 &&
    wavBuf[i + 1] === 0x61 &&
    wavBuf[i + 2] === 0x74 &&
    wavBuf[i + 3] === 0x61
  ) {
    dataSize = wavBuf.readUInt32LE(i + 4);
    dataOffset = i + 8;
    break;
  }
}

const sampleRate = 16000;
const totalSamples = Math.floor(dataSize / 2);
const exactDurationSec = totalSamples / sampleRate;
const durationMs = Math.round(exactDurationSec * 1000);
const frameStepMs = 10;
const samplesPerFrame = (sampleRate * frameStepMs) / 1000;
const totalEnergyFrames = Math.floor(totalSamples / samplesPerFrame);
const energyDb = new Float32Array(totalEnergyFrames);

for (let f = 0; f < totalEnergyFrames; f++) {
  let sumSq = 0;
  const base = dataOffset + f * samplesPerFrame * 2;
  for (let s = 0; s < samplesPerFrame; s++) {
    const val = wavBuf.readInt16LE(base + s * 2) / 32768;
    sumSq += val * val;
  }
  const rms = Math.sqrt(sumSq / samplesPerFrame);
  energyDb[f] = rms > 1e-6 ? 20 * Math.log10(rms) : -120;
}

function isVoiceAtMs(ms, threshDb = -38) {
  const idx = Math.floor(ms / frameStepMs);
  if (idx < 0 || idx >= energyDb.length) return false;
  return energyDb[idx] > threshDb;
}

const silences = [];
let silStart = null;
for (let f = 0; f < totalEnergyFrames; f++) {
  if (energyDb[f] <= -38) {
    if (silStart === null) silStart = f * frameStepMs;
  } else if (silStart !== null) {
    const silEnd = f * frameStepMs;
    if (silEnd - silStart >= 140) {
      silences.push({
        startMs: silStart,
        endMs: silEnd,
        durationMs: silEnd - silStart,
      });
    }
    silStart = null;
  }
}
if (silStart !== null) {
  const silEnd = totalEnergyFrames * frameStepMs;
  if (silEnd - silStart >= 140) {
    silences.push({
      startMs: silStart,
      endMs: silEnd,
      durationMs: silEnd - silStart,
    });
  }
}

// 4. Reconstruct words & normalize spelling
const whisperData = JSON.parse(fs.readFileSync(whisperJsonPath, "utf8"));
const rawWords = [];

for (const seg of whisperData.transcription || []) {
  const txt = seg.text;
  if (!txt || txt.trim() === "") continue;
  const tok = seg.tokens && seg.tokens[0];
  const dtwMs =
    tok && typeof tok.t_dtw === "number" && tok.t_dtw >= 0
      ? tok.t_dtw * 10
      : null;
  const startMs = dtwMs !== null ? dtwMs : seg.offsets.from;
  const endMs =
    dtwMs !== null ? Math.max(dtwMs + 80, seg.offsets.to) : seg.offsets.to;
  const prob = tok ? tok.p : 0.9;

  const startsNewWord = /^\s/.test(txt) && !/^\s*[.,?!]+$/.test(txt);
  if (startsNewWord || rawWords.length === 0) {
    rawWords.push({ word: txt.trim(), startMs, endMs, confidence: prob });
  } else {
    const prev = rawWords[rawWords.length - 1];
    prev.word += txt.trim();
    prev.endMs = Math.max(prev.endMs, endMs);
    prev.confidence = Math.min(prev.confidence, prob);
  }
}

for (let i = 0; i < rawWords.length; i++) {
  const cur = rawWords[i];
  const next = i + 1 < rawWords.length ? rawWords[i + 1] : null;
  if (next) {
    cur.endMs = Math.max(
      cur.startMs + 80,
      Math.min(cur.endMs + 160, next.startMs),
    );
  } else {
    cur.endMs = Math.min(durationMs, Math.max(cur.startMs + 220, cur.endMs));
  }
}

const replacements = pronMap.replacements || {};
const cleaned = rawWords.map((w) => {
  const bare = w.word.replace(/[.,!?]+$/, "");
  const punct = w.word.match(/[.,!?]+$/)?.[0] || "";
  const lower = bare.toLowerCase();
  const word = replacements[lower] ? replacements[lower] + punct : w.word;
  return { ...w, word };
});

// Trim silence edges per word
for (let i = 0; i < cleaned.length; i++) {
  const w = cleaned[i];
  let s = w.startMs;
  let e = w.endMs;
  while (s + 10 < e - 90 && !isVoiceAtMs(s, -40) && !isVoiceAtMs(s + 10, -40)) {
    s += 10;
  }
  while (e - 10 > s + 90 && !isVoiceAtMs(e - 10, -40) && !isVoiceAtMs(e - 20, -40)) {
    e -= 10;
  }
  if (e < w.endMs) e = Math.min(w.endMs, e + 20);
  if (i > 0 && s < cleaned[i - 1].endMs) s = cleaned[i - 1].endMs;
  if (e <= s + 60) e = Math.min(durationMs, s + 110);
  w.startMs = s;
  w.endMs = e;
}

// 5. Group into CapCut Selected Text caption groups
const keepTogether = new Set(pronMap.keepTogetherPairs || []);
const normWord = (w) =>
  w
    .toLowerCase()
    .replace(/[.,!?]+$/g, "")
    .replace(/[^a-z0-9-]/g, "");
const isPaired = (a, b) => keepTogether.has(`${normWord(a)}|${normWord(b)}`);

const groups = [];
let current = [];
for (let i = 0; i < cleaned.length; i++) {
  const w = cleaned[i];
  const prev = current.length > 0 ? current[current.length - 1] : null;
  const next = i + 1 < cleaned.length ? cleaned[i + 1] : null;

  let split = false;
  if (prev) {
    const gap = w.startMs - prev.endMs;
    const prevEndsSentence = /[.!?]$/.test(prev.word);
    const prevEndsClause = /,$/.test(prev.word);
    const currentText = current.map((x) => x.word).join(" ");
    const charLen = currentText.length + 1 + w.word.length;

    if (prevEndsSentence || gap >= 240) split = true;
    else if (prevEndsClause && current.length >= 1) split = true;
    else if (
      next &&
      isPaired(w.word, next.word) &&
      (current.length >= 2 || charLen + next.word.length > 26)
    ) {
      split = true;
    } else if (current.length >= 4 || (charLen > 24 && current.length >= 2)) {
      split = true;
    }
  }
  if (split && current.length > 0) {
    groups.push(current);
    current = [];
  }
  current.push(w);
}
if (current.length > 0) groups.push(current);

const balanced = [];
for (const g of groups) {
  if (
    g.length === 1 &&
    balanced.length > 0 &&
    balanced[balanced.length - 1].length <= 4 &&
    !/[.!?]$/.test(balanced[balanced.length - 1].at(-1).word) &&
    g[0].startMs - balanced[balanced.length - 1].at(-1).endMs < 260
  ) {
    balanced[balanced.length - 1].push(g[0]);
  } else {
    balanced.push(g);
  }
}

const captionGroups = balanced.map((words, idx) => ({
  id: idx + 1,
  text: words.map((w) => w.word).join(" "),
  startMs: words[0].startMs,
  endMs: words[words.length - 1].endMs,
  words: words.map((w) => ({
    word: w.word,
    startMs: w.startMs,
    endMs: w.endMs,
  })),
}));

// 6. Export alignment.json, captions.json, captions.srt
fs.mkdirSync(path.dirname(alignmentOutPath), { recursive: true });
fs.mkdirSync(srtOutDir, { recursive: true });
fs.writeFileSync(
  alignmentOutPath,
  JSON.stringify(
    {
      audioFile: narrationRel,
      language: "id-ID",
      durationSeconds: Number(exactDurationSec.toFixed(6)),
      durationMs,
      silences,
      words: cleaned,
    },
    null,
    2,
  ),
  "utf8",
);
fs.writeFileSync(
  captionsOutPath,
  JSON.stringify({ language: "id-ID", durationMs, groups: captionGroups }, null, 2),
  "utf8",
);

const formatSrt = (ms) => {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const milli = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(milli).padStart(3, "0")}`;
};
fs.writeFileSync(
  path.join(srtOutDir, "captions.srt"),
  captionGroups
    .map(
      (g) => `${g.id}\n${formatSrt(g.startMs)} --> ${formatSrt(g.endMs)}\n${g.text}\n`,
    )
    .join("\n"),
  "utf8",
);

// 7. Update episodes/<id>/episode.json with exact audio duration, captions, silences & optional cue-phrase sync
if (fs.existsSync(videoDataPath)) {
  const videoData = JSON.parse(fs.readFileSync(videoDataPath, "utf8"));
  videoData.durationMs = durationMs;
  videoData.audio = {
    ...(videoData.audio || {}),
    narrationSrc: narrationRel,
  };
  videoData.captions = captionGroups;
  videoData.silences = silences;

  if (syncScenes && Array.isArray(videoData.scenes)) {
    const findPhraseMs = (phrase, fromIdx = 0) => {
      const targets = phrase.split(/\s+/).map(normWord).filter(Boolean);
      if (targets.length === 0) return null;
      for (let i = fromIdx; i <= cleaned.length - targets.length; i++) {
        let ok = true;
        for (let j = 0; j < targets.length; j++) {
          if (normWord(cleaned[i + j].word) !== targets[j]) {
            ok = false;
            break;
          }
        }
        if (ok) return { index: i, ms: Math.max(0, cleaned[i].startMs - 70) };
      }
      return null;
    };

    let cursor = 0;
    const matchedStarts = videoData.scenes.map((sc) => {
      if (!sc.cuePhrase) return null;
      const found = findPhraseMs(sc.cuePhrase, cursor);
      if (found) {
        cursor = found.index + 1;
        return found.ms;
      }
      console.warn(`  [WARN] cuePhrase not found for ${sc.id}: "${sc.cuePhrase}"`);
      return null;
    });

    for (let i = 0; i < videoData.scenes.length; i++) {
      if (matchedStarts[i] !== null) {
        videoData.scenes[i].startMs =
          i === 0 ? Math.max(videoData.intro?.durationMs || 1500, matchedStarts[i]) : matchedStarts[i];
      }
    }
    for (let i = 0; i < videoData.scenes.length; i++) {
      const nextStart =
        i + 1 < videoData.scenes.length
          ? videoData.scenes[i + 1].startMs
          : videoData.outroStartMs || Math.max(videoData.scenes[i].startMs + 2000, durationMs - 6000);
      videoData.scenes[i].endMs = nextStart;
    }
  }

  fs.writeFileSync(videoDataPath, JSON.stringify(videoData, null, 2) + "\n", "utf8");
  console.log(
    `Updated episodes/${episodePaths.id}/episode.json with exact audio duration, captions, and silences!`,
  );
}

console.log(
  `Done! Duration: ${exactDurationSec.toFixed(2)}s (${durationMs}ms), Words: ${cleaned.length}, Caption groups: ${captionGroups.length}, Silences: ${silences.length}`,
);
