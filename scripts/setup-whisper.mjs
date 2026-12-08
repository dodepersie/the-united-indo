import path from "path";
import {
  downloadWhisperModel,
  installWhisperCpp,
} from "@remotion/install-whisper-cpp";

const projectRoot = process.cwd();
const whisperDir = path.join(projectRoot, "whisper.cpp");
const modelName = process.argv[2] || "small";

console.log(`Installing whisper.cpp into: ${whisperDir}`);
await installWhisperCpp({
  to: whisperDir,
  version: "1.5.5",
});

console.log(`Downloading Whisper multilingual model: ${modelName}`);
await downloadWhisperModel({
  model: modelName,
  folder: whisperDir,
});

console.log("Done! Whisper is ready for `npm run audio:align` on this PC.");
