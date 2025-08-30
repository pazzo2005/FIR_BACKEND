// src/controllers/transcribeController.js
import fs from "fs";
import multer from "multer";
import { spawn } from "child_process";
import { Model, KaldiRecognizer } from "vosk";

const upload = multer({ dest: "uploads/" });

// Load vosk model once
const modelPath = "models/vosk-model-small-en-us-0.15";
let model;
try {
  model = new Model(modelPath);
  console.log("✅ Vosk model loaded:", modelPath);
} catch (err) {
  console.error("❌ Failed to load Vosk model:", err);
}

export const transcribeAudio = [
  upload.single("audio"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No audio uploaded" });

      const inputPath = req.file.path;
      const wavPath = `${inputPath}.wav`;

      // Convert webm → wav
      await new Promise((resolve, reject) => {
        const ffmpeg = spawn("ffmpeg", [
          "-i", inputPath,
          "-ar", "16000",
          "-ac", "1",
          wavPath,
        ]);
        ffmpeg.on("close", resolve);
        ffmpeg.on("error", reject);
      });

      const wf = fs.readFileSync(wavPath);
      const rec = new KaldiRecognizer(model, 16000);
      rec.acceptWaveform(wf);
      const result = JSON.parse(rec.finalResult());

      // cleanup
      fs.unlinkSync(inputPath);
      fs.unlinkSync(wavPath);

      return res.json({ transcript: result.text });
    } catch (err) {
      console.error("❌ Transcription error:", err);
      return res.status(500).json({ error: "Failed to transcribe audio" });
    }
  },
];
