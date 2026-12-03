#!/usr/bin/env node
/**
 * Reproducible real-time streaming runner for public speech-to-speech translation APIs:
 *   - gemini4 : models/gemini-4-live-translate (env: GEMINI_API_KEY)
 *   - openai  : gpt-realtime-translate + gpt-4o-transcribe (env: OPENAI_API_KEY)
 *   - qwen    : qwen3.8-livetranslate-flash-realtime (env: DASHSCOPE_API_KEY)
 *
 * Usage:
 *   node scripts/run_rivals.mjs --provider gemini4|openai|qwen --audio <wav> --src en --target ja --out <dir>
 *
 * Requires Node.js 22+ (built-in WebSocket) and ffmpeg.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const PROVIDER = arg("provider");
const AUDIO = arg("audio");
const SRC = arg("src", "en");
const TARGET = arg("target", "ja");
const OUT = arg("out");
if (!["gemini4", "openai", "qwen"].includes(PROVIDER) || !AUDIO || !OUT) {
  console.error("Usage: node scripts/run_rivals.mjs --provider gemini4|openai|qwen --audio <wav> --src <lang> --target <lang> --out <dir>");
  process.exit(2);
}

const requireEnv = (name) => {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
const pcmAt = (rate) => execFileSync("ffmpeg", ["-v", "error", "-i", AUDIO, "-vn", "-ac", "1", "-ar", String(rate), "-f", "s16le", "-"], { maxBuffer: 1 << 29 });

function rms16(buf) {
  const n = buf.length >> 1;
  if (!n) return 0;
  let sum = 0;
  for (let i = 0; i < buf.length; i += 2) { const s = buf.readInt16LE(i); sum += s * s; }
  return Math.sqrt(sum / n);
}

const OUT_RATE = 24000;
const state = { t0: null, ready: false, chunks: [], src: [], dst: [], usage: [], errors: [], lastActive: Date.now() };
const rel = () => (state.t0 === null ? -1 : Date.now() - state.t0);
const gotAudio = (b64) => {
  const buf = Buffer.from(b64, "base64");
  if (!buf.length) return;
  const r = rms16(buf);
  const active = r >= 250;
  state.chunks.push({ atMs: rel(), buf, rms: Math.round(r * 10) / 10, active });
  if (active) state.lastActive = Date.now();
};

const cfg = {
  gemini4: {
    model: "gemini-4-live-translate",
    inRate: 16000,
    connect: () => new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(requireEnv("GEMINI_API_KEY"))}`),
    onOpen: (ws) => ws.send(JSON.stringify({
      setup: {
        model: "models/gemini-4-live-translate",
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        contextWindowCompression: { slidingWindow: {} },
        sessionResumption: {},
        generationConfig: { responseModalities: ["AUDIO"], translationConfig: { targetLanguageCode: TARGET, echoTargetLanguage: false } },
      },
    })),
    onMsg: (m) => {
      if (m.setupComplete) { state.ready = true; return; }
      if (m.usageMetadata) state.usage.push({ atMs: rel(), ...m.usageMetadata });
      const sc = m.serverContent;
      if (!sc) return;
      for (const p of sc.modelTurn?.parts ?? []) if (p.inlineData?.data) gotAudio(p.inlineData.data);
      if (sc.inputTranscription?.text) state.src.push({ atMs: rel(), text: sc.inputTranscription.text });
      if (sc.outputTranscription?.text) state.dst.push({ atMs: rel(), text: sc.outputTranscription.text });
    },
    send: (ws, chunk) => ws.send(JSON.stringify({ realtimeInput: { audio: { data: chunk.toString("base64"), mimeType: "audio/pcm;rate=16000" } } })),
  },
  openai: {
    model: "gpt-realtime-translate",
    inRate: 24000,
    connect: () => new WebSocket("wss://api.openai.com/v1/realtime/translations?model=gpt-realtime-translate", {
      headers: { Authorization: `Bearer ${requireEnv("OPENAI_API_KEY")}` },
    }),
    onOpen: () => {},
    onMsg: (m, ws) => {
      const t = String(m.type ?? "");
      if (t === "session.created") {
        ws.send(JSON.stringify({ type: "session.update", session: { audio: { input: { transcription: { model: "gpt-4o-transcribe" } }, output: { language: TARGET } } } }));
      } else if (t === "session.updated") state.ready = true;
      else if (/output_audio\.delta$|response\.audio\.delta$/.test(t)) gotAudio(String(m.delta ?? ""));
      else if (/input_transcript\.delta$|input_audio_transcription\.delta$/.test(t)) state.src.push({ atMs: rel(), text: String(m.delta ?? "") });
      else if (/output_transcript\.delta$|output_audio_transcript\.delta$/.test(t)) state.dst.push({ atMs: rel(), text: String(m.delta ?? "") });
      else if (t === "error") state.errors.push(m);
    },
    send: (ws, chunk) => ws.send(JSON.stringify({ type: "session.input_audio_buffer.append", audio: chunk.toString("base64") })),
  },
  qwen: {
    model: "qwen3.8-livetranslate-flash-realtime",
    inRate: 16000,
    connect: () => new WebSocket("wss://dashscope-intl.aliyuncs.com/api-ws/v1/realtime?model=qwen3.8-livetranslate-flash-realtime", {
      headers: { Authorization: `Bearer ${requireEnv("DASHSCOPE_API_KEY")}` },
    }),
    onOpen: (ws) => ws.send(JSON.stringify({
      event_id: `session_${Date.now()}`,
      type: "session.update",
      session: {
        modalities: ["text", "audio"], input_audio_format: "pcm16", output_audio_format: "pcm24",
        translation: { language: TARGET },
        input_audio_transcription: { model: "qwen3-asr-flash-realtime", language: SRC },
        turn_detection: { type: "server_vad", threshold: 0.35, silence_duration_ms: 700, create_response: true, interrupt_response: false },
        enable_voice_clone: true, voice_clone_options: { frequency: "always" },
      },
    })),
    onMsg: (m) => {
      const t = String(m.type ?? "");
      if (t === "session.updated") state.ready = true;
      else if (t === "response.audio.delta" || t === "response.output_audio.delta") gotAudio(String(m.delta ?? ""));
      else if (t === "conversation.item.input_audio_transcription.completed") state.src.push({ atMs: rel(), text: String(m.transcript ?? m.text ?? "") });
      else if (t === "response.audio_transcript.done" || t === "response.output_audio_transcript.done") state.dst.push({ atMs: rel(), text: String(m.transcript ?? m.text ?? "") });
      else if (t === "response.done" && m.response?.usage) state.usage.push({ atMs: rel(), ...m.response.usage });
      else if (t === "error") state.errors.push(m);
    },
    send: (ws, chunk) => ws.send(JSON.stringify({ type: "input_audio_buffer.append", audio: chunk.toString("base64") })),
  },
}[PROVIDER];

const pcm = pcmAt(cfg.inRate);
const chunkBytes = (cfg.inRate / 10) * 2;
mkdirSync(OUT, { recursive: true });
const ws = cfg.connect();
ws.addEventListener("open", () => cfg.onOpen(ws));
ws.addEventListener("message", async (ev) => {
  const txt = typeof ev.data === "string" ? ev.data : Buffer.from(await ev.data.arrayBuffer()).toString();
  try { cfg.onMsg(JSON.parse(txt), ws); } catch {}
});
ws.addEventListener("error", (e) => state.errors.push({ socket: String(e.message || "ws error") }));

const readyBy = Date.now() + 20000;
while (!state.ready && Date.now() < readyBy && ws.readyState !== 3) await sleep(50);
if (!state.ready) throw new Error("Session did not become ready");

state.t0 = Date.now();
const filmMs = Math.ceil(pcm.length / chunkBytes) * 100;
for (let i = 0; i * chunkBytes < pcm.length; i++) {
  await sleep(state.t0 + i * 100 - Date.now());
  let c = pcm.subarray(i * chunkBytes, (i + 1) * chunkBytes);
  if (c.length < chunkBytes) c = Buffer.concat([c, Buffer.alloc(chunkBytes - c.length)]);
  if (ws.readyState === 1) cfg.send(ws, c);
}
const silence = Buffer.alloc(chunkBytes);
for (let i = 0; ; i++) {
  await sleep(state.t0 + filmMs + i * 100 - Date.now());
  if (ws.readyState !== 1) break;
  cfg.send(ws, silence);
  if (Date.now() - state.lastActive > 8000 || rel() - filmMs > 45000) break;
}
try { ws.close(); } catch {}

let cursor = 0;
const placed = state.chunks.map((c) => {
  const start = Math.max(c.atMs, cursor);
  const ms = (c.buf.length / 2 / OUT_RATE) * 1000;
  cursor = start + ms;
  return { arrivedMs: c.atMs, startMs: Math.round(start), ms: Math.round(ms), rms: c.rms, active: c.active };
});
const tl = Buffer.alloc(Math.ceil(((cursor + 500) / 1000) * OUT_RATE) * 2);
state.chunks.forEach((c, i) => c.buf.copy(tl, Math.round((placed[i].startMs / 1000) * OUT_RATE) * 2));
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + tl.length, 4); h.write("WAVE", 8); h.write("fmt ", 12); h.writeUInt32LE(16, 16);
h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(OUT_RATE, 24); h.writeUInt32LE(OUT_RATE * 2, 28);
h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(tl.length, 40);
writeFileSync(join(OUT, "timeline.wav"), Buffer.concat([h, tl]));
writeFileSync(join(OUT, "meta.json"), JSON.stringify({ provider: PROVIDER, model: cfg.model, filmMs, errors: state.errors, usage: state.usage, src: state.src, dst: state.dst, chunks: placed }, null, 2) + "\n");
console.log(JSON.stringify({ provider: PROVIDER, model: cfg.model, errors: state.errors.length, chunks: placed.length }));
