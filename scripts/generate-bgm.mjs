import fs from "fs";
import path from "path";
import {
  PROJECT_ROOT,
  getEpisodePaths,
  parseCliArgs,
} from "./lib/episode-utils.mjs";

const projectRoot = PROJECT_ROOT;
const { flags } = parseCliArgs(process.argv.slice(2));
const episodePaths =
  typeof flags.id === "string" ? getEpisodePaths(flags.id) : null;

const alignmentPath = episodePaths
  ? path.join(episodePaths.publicEpisodeDir, "alignment.json")
  : null;
const episodeJsonPath = episodePaths ? episodePaths.episodeJson : null;

let durationSec =
  flags.duration !== undefined && Number.isFinite(Number(flags.duration))
    ? Number(flags.duration)
    : 30;
if (alignmentPath && fs.existsSync(alignmentPath)) {
  const al = JSON.parse(fs.readFileSync(alignmentPath, "utf8"));
  if (al.durationSeconds) durationSec = al.durationSeconds;
} else if (episodeJsonPath && fs.existsSync(episodeJsonPath)) {
  const ep = JSON.parse(fs.readFileSync(episodeJsonPath, "utf8"));
  if (ep.durationMs) durationSec = ep.durationMs / 1000;
}

const bgmDir = episodePaths
  ? episodePaths.publicAudioDir
  : path.join(projectRoot, "public", "shared", "music");
fs.mkdirSync(bgmDir, { recursive: true });

const SR = 48000;
const totalSec = Math.max(10, Math.ceil(durationSec) + 1);
const totalN = Math.floor(totalSec * SR);
const bgmL = new Float32Array(totalN);
const bgmR = new Float32Array(totalN);

function writeWavStereo(filePath, left, right) {
  const numSamples = left.length;
  const numChannels = 2;
  const blockAlign = numChannels * 2;
  const byteRate = SR * blockAlign;
  const dataSize = numSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.tanh(left[i]);
    const r = Math.tanh(right[i]);
    buffer.writeInt16LE(
      Math.max(-32767, Math.min(32767, Math.round(l * 30000))),
      offset,
    );
    buffer.writeInt16LE(
      Math.max(-32767, Math.min(32767, Math.round(r * 30000))),
      offset + 2,
    );
    offset += 4;
  }
  fs.writeFileSync(filePath, buffer);
}

function makeRng(seed = 20261209) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

function lowpass(arr, cutoffHz) {
  const out = new Float32Array(arr.length);
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SR;
  const alpha = dt / (rc + dt);
  let y = 0;
  for (let i = 0; i < arr.length; i++) {
    y += alpha * (arr[i] - y);
    out[i] = y;
  }
  return out;
}

const rng = makeRng(20261209);

function addPadChord(startSec, endSec, freqs, gain, brightness = 900, fadeSec = 0.5) {
  const s0 = Math.max(0, Math.floor(startSec * SR));
  const s1 = Math.min(totalN, Math.floor(endSec * SR));
  const len = s1 - s0;
  if (len <= 0) return;

  const tmpL = new Float32Array(len);
  const tmpR = new Float32Array(len);
  const fadeN = Math.min(Math.floor(fadeSec * SR), Math.floor(len / 2));

  for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
    const baseF = freqs[fIdx];
    const detune = (fIdx % 2 === 0 ? 1 : -1) * 0.0028;
    const fL = baseF * (1 + detune);
    const fR = baseF * (1 - detune);
    const ph = fIdx * 1.17;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const lfo = 1 + 0.055 * Math.sin(2 * Math.PI * 0.28 * t + ph);
      tmpL[i] +=
        (Math.sin(2 * Math.PI * fL * t + ph) * 0.62 +
          Math.sin(4 * Math.PI * fL * t + ph) * 0.22 +
          Math.sin(6 * Math.PI * fL * t + ph) * 0.08) *
        lfo;
      tmpR[i] +=
        (Math.sin(2 * Math.PI * fR * t + ph + 0.42) * 0.62 +
          Math.sin(4 * Math.PI * fR * t + ph + 0.42) * 0.22 +
          Math.sin(6 * Math.PI * fR * t + ph + 0.42) * 0.08) *
        lfo;
    }
  }

  const filtL = lowpass(tmpL, brightness);
  const filtR = lowpass(tmpR, brightness);
  const norm = gain / Math.max(1, freqs.length);

  for (let i = 0; i < len; i++) {
    let env = 1;
    if (i < fadeN) env = i / fadeN;
    else if (i > len - fadeN) env = (len - i) / fadeN;
    bgmL[s0 + i] += filtL[i] * norm * env;
    bgmR[s0 + i] += filtR[i] * norm * env;
  }
}

function addPulseBass(startSec, endSec, rootFreq, bpm, gain) {
  const beatSec = 60 / bpm;
  const stepSec = beatSec / 2;
  for (let t = startSec; t < endSec; t += stepSec) {
    const s0 = Math.floor(t * SR);
    const durN = Math.min(Math.floor(stepSec * 0.8 * SR), totalN - s0);
    if (durN <= 0 || s0 < 0) continue;
    const accent = Math.round((t - startSec) / stepSec) % 4 === 0 ? 1.18 : 0.72;
    for (let i = 0; i < durN; i++) {
      const lt = i / SR;
      const env = Math.min(1, lt / 0.007) * Math.exp(-lt * 8.2);
      const val =
        (Math.sin(2 * Math.PI * rootFreq * lt) * 0.78 +
          Math.sin(4 * Math.PI * rootFreq * lt) * 0.22) *
        env *
        gain *
        accent;
      bgmL[s0 + i] += val;
      bgmR[s0 + i] += val;
    }
  }
}

function addSoftKickAndHat(startSec, endSec, bpm, kickGain, hatGain) {
  const beatSec = 60 / bpm;
  let beatIdx = 0;
  for (let t = startSec; t < endSec; t += beatSec) {
    const s0 = Math.floor(t * SR);
    if (kickGain > 0 && beatIdx % 2 === 0) {
      const kLen = Math.min(Math.floor(0.24 * SR), totalN - s0);
      for (let i = 0; i < kLen; i++) {
        const lt = i / SR;
        const freq = 46 + 72 * Math.exp(-lt * 25);
        const env = Math.exp(-lt * 13);
        const v = Math.sin(2 * Math.PI * freq * lt) * env * kickGain;
        bgmL[s0 + i] += v;
        bgmR[s0 + i] += v;
      }
    }
    if (hatGain > 0) {
      const hs0 = Math.floor((t + beatSec * 0.5) * SR);
      const hLen = Math.min(Math.floor(0.045 * SR), totalN - hs0);
      for (let i = 0; i < hLen; i++) {
        const lt = i / SR;
        const env = Math.exp(-lt * 65);
        const n = rng() * env * hatGain;
        bgmL[hs0 + i] += n * 0.9;
        bgmR[hs0 + i] += n * 1.1;
      }
    }
    beatIdx++;
  }
}

const CHORDS = {
  Dm: [73.42, 146.83, 174.61, 220.0, 293.66],
  Bb: [58.27, 116.54, 174.61, 233.08, 293.66],
  Gm: [98.0, 146.83, 196.0, 233.08, 293.66],
  F: [87.31, 174.61, 220.0, 261.63, 349.23],
  C: [65.41, 130.81, 196.0, 261.63, 329.63],
  Am: [55.0, 110.0, 164.81, 220.0, 261.63],
};

const darkCycle = [
  { chord: CHORDS.Dm, bass: 73.42 },
  { chord: CHORDS.Bb, bass: 58.27 },
  { chord: CHORDS.Gm, bass: 98.0 },
  { chord: CHORDS.Am, bass: 55.0 },
];
const hopefulCycle = [
  { chord: CHORDS.F, bass: 87.31 },
  { chord: CHORDS.C, bass: 65.41 },
  { chord: CHORDS.Dm, bass: 73.42 },
  { chord: CHORDS.Bb, bass: 58.27 },
];

const bpm = 116;
const barSec = (60 / bpm) * 4;
const chordDur = barSec * 2;
const liftStart = totalSec * 0.68;

let barIdx = 0;
for (let t = 0; t < totalSec; t += chordDur) {
  const end = Math.min(totalSec, t + chordDur + 0.15);
  const isHopeful = t >= liftStart;
  const item = isHopeful
    ? hopefulCycle[barIdx % hopefulCycle.length]
    : darkCycle[barIdx % darkCycle.length];

  addPadChord(t, end, item.chord, isHopeful ? 0.36 : 0.3, isHopeful ? 1350 : 920, 0.5);
  addPulseBass(t, Math.min(totalSec, t + chordDur), item.bass, bpm, 0.19);
  addSoftKickAndHat(t, Math.min(totalSec, t + chordDur), bpm, 0.22, 0.04);
  barIdx++;
}

let maxAbs = 1e-6;
for (let i = 0; i < totalN; i++) {
  maxAbs = Math.max(maxAbs, Math.abs(bgmL[i]), Math.abs(bgmR[i]));
}
const g = 0.78 / maxAbs;
for (let i = 0; i < totalN; i++) {
  bgmL[i] *= g;
  bgmR[i] *= g;
}

const outPath = path.join(bgmDir, "documentary-score.wav");
writeWavStereo(outPath, bgmL, bgmR);
console.log(
  `Generated ${outPath} (${totalSec.toFixed(1)}s, ${(fs.statSync(outPath).size / 1024 / 1024).toFixed(2)} MB)`,
);
