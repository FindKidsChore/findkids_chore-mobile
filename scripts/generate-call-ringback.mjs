import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// A quiet 425 Hz ringback: 0.9 s on, 2.1 s off. Loop the whole WAV in-app.
const sampleRate = 12_000;
const durationSeconds = 3;
const toneSeconds = 0.9;
const fadeSeconds = 0.012;
const samples = sampleRate * durationSeconds;
const pcmBytes = samples * 2;
const wav = Buffer.alloc(44 + pcmBytes);

wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20); // PCM
wav.writeUInt16LE(1, 22); // mono
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(pcmBytes, 40);

for (let index = 0; index < samples; index += 1) {
  const time = index / sampleRate;
  if (time >= toneSeconds) continue;
  const fade = Math.min(1, time / fadeSeconds, (toneSeconds - time) / fadeSeconds);
  const value = Math.round(
    Math.sin(2 * Math.PI * 425 * time) * 32767 * 0.18 * fade,
  );
  wav.writeInt16LE(value, 44 + index * 2);
}

const target = resolve("assets/sounds/outgoing-ringback.wav");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, wav);
