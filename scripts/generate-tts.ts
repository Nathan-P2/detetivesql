import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHAPTERS } from "../src/lib/campaign/chapters/index";
import { readScript } from "../src/lib/campaign/screenplay";
import type { Beat, Line, Mood } from "../src/lib/campaign/types";
import { normalizeSpeechText } from "../src/lib/tts/normalize";
import { synthesizeGeminiRaw, synthesizeWithElevenLabs } from "../src/lib/tts/provider";
import type { SpeakerId } from "../src/lib/tts/gemini-cast";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "audio", "lines");
const MANIFEST_PATH = path.join(ROOT, "src", "lib", "audio", "manifest.json");

interface TargetLine {
  key: string;
  id: string;
  who: SpeakerId;
  mood: Mood;
  via?: Line["via"];
  text: string;
}

function loadEnvFile() {
  const envPath = path.join(ROOT, ".env");
  if (!existsSync(envPath)) return;
  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

function collectFromBeats(beats: Beat[], acc: Map<string, TargetLine>) {
  const add = (who: SpeakerId, mood: Mood, text: string, via?: Line["via"]) => {
    if (text.includes("{nome}")) return; // Dynamic player name — synthesized at runtime.
    const key = `${who}|${mood}|${text}`;
    if (acc.has(key)) return;
    const hash = createHash("sha1").update(key).digest("hex").slice(0, 10);
    acc.set(key, { key, id: `${who}-${hash}`, who, mood, via, text });
  };

  for (const beat of beats) {
    if ("place" in beat) continue;
    if ("options" in beat) {
      for (const opt of beat.options) {
        add("voce", "neutro", opt.text);
        for (const reply of opt.reply) {
          add(reply.who, reply.mood, reply.text, reply.via);
        }
      }
    } else {
      add(beat.who, beat.mood, beat.text, beat.via);
    }
  }
}

function collectAllStaticLines(): TargetLine[] {
  const acc = new Map<string, TargetLine>();
  for (const ch of CHAPTERS) {
    for (const step of ch.steps) {
      if (step.kind === "scene") {
        collectFromBeats(readScript(step.script), acc);
      } else if (step.kind === "confront") {
        collectFromBeats(readScript(step.intro), acc);
        for (const lie of step.lies) {
          collectFromBeats(readScript(lie.broken), acc);
        }
        collectFromBeats(readScript(step.outro), acc);
      } else if (step.kind === "accuse") {
        collectFromBeats(readScript(step.intro), acc);
        collectFromBeats(readScript(step.outro), acc);
      } else if (step.kind === "ending") {
        collectFromBeats(readScript(step.intro), acc);
        for (const end of step.endings) {
          collectFromBeats(readScript(end.script), acc);
        }
        collectFromBeats(readScript(step.epilogue), acc);
      }
    }
  }
  return [...acc.values()];
}

function pickSample(all: TargetLine[]): TargetLine[] {
  const wanted: SpeakerId[] = ["rangel", "iris", "bruno", "clara"];
  const picked: TargetLine[] = [];
  for (const who of wanted) {
    const match =
      all.find((l) => l.who === who && l.mood !== "neutro" && l.text.length >= 45) ??
      all.find((l) => l.who === who && l.text.length >= 45) ??
      all.find((l) => l.who === who);
    if (match) picked.push(match);
  }
  return picked;
}

function encodePcmToMp3(pcm: Buffer, sampleRate: number, outFile: string) {
  const res = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "s16le",
      "-ar",
      String(sampleRate),
      "-ac",
      "1",
      "-i",
      "pipe:0",
      "-codec:a",
      "libmp3lame",
      "-b:a",
      "96k",
      "-f",
      "mp3",
      outFile,
    ],
    { input: pcm, stdio: ["pipe", "ignore", "pipe"] }
  );
  if (res.status !== 0) {
    throw new Error(`ffmpeg falhou (${res.status}): ${res.stderr.toString("utf8").slice(0, 200)}`);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function parseRetryDelayMs(msg: string, attempt: number): number {
  const retryMatch = msg.match(/retryDelay["']?\s*[:=]\s*["']?(\d+(?:\.\d+)?)s/i) ?? msg.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
  if (retryMatch) {
    const secs = Number.parseFloat(retryMatch[1]);
    if (Number.isFinite(secs) && secs > 0) return Math.min(90_000, Math.ceil(secs + 2) * 1000);
  }
  return Math.min(65_000, 12_000 * attempt);
}

function isDailyQuotaError(msg: string): boolean {
  return (
    msg.includes("quota_exceeded") ||
    msg.includes("exceeds your quota") ||
    msg.includes("PerDay") ||
    msg.includes("GenerateRequestsPerDay") ||
    /per day/i.test(msg) ||
    /limit:\s*0\b/i.test(msg)
  );
}

async function generateWithRetry(target: TargetLine, provider: "elevenlabs" | "gemini", maxAttempts = 6) {
  const normalized = normalizeSpeechText(target.text);
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      if (provider === "elevenlabs") {
        const res = await synthesizeWithElevenLabs({
          who: target.who,
          text: normalized,
          mood: target.mood,
          via: target.via,
        });
        return { data: res.buffer, mimeType: res.contentType, sampleRate: 44100 };
      }
      return await synthesizeGeminiRaw({
        who: target.who,
        text: normalized,
        mood: target.mood,
        via: target.via,
        timeoutMs: 90_000,
      });
    } catch (err) {
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      if (isDailyQuotaError(msg)) throw err;
      const isTransient =
        msg.includes("(429)") ||
        msg.includes("(500)") ||
        msg.includes("(502)") ||
        msg.includes("(503)") ||
        msg.includes("(504)") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("TimeoutError") ||
        msg.includes("timeout") ||
        msg.includes("aborted") ||
        msg.includes("fetch failed") ||
        msg.includes("ECONNRESET") ||
        msg.includes("sem áudio");
      if (!isTransient || attempt === maxAttempts) throw err;
      const waitMs = parseRetryDelayMs(msg, attempt);
      console.log(`  [retry ${attempt}/${maxAttempts}] ${msg.slice(0, 120)} — aguardando ${Math.round(waitMs / 1000)}s...`);
      await sleep(waitMs);
    }
  }
  throw new Error("Falha inesperada ao gerar áudio.");
}

async function listElevenLabsVoices() {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    console.error("Erro: defina ELEVENLABS_API_KEY no arquivo .env.");
    process.exit(1);
  }
  const res = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: { "xi-api-key": apiKey },
  });
  if (!res.ok) throw new Error(`ElevenLabs /v1/voices falhou (${res.status})`);
  const data = (await res.json()) as {
    voices?: Array<{ voice_id: string; name: string; labels?: Record<string, string> }>;
  };
  for (const v of data.voices ?? []) {
    const labels = v.labels ? Object.entries(v.labels).map(([k, val]) => `${k}=${val}`).join(", ") : "";
    console.log(`${v.voice_id}  ${v.name.padEnd(20)}  ${labels}`);
  }
}

async function main() {
  loadEnvFile();
  const args = new Set(process.argv.slice(2));
  if (args.has("--list-voices")) {
    await listElevenLabsVoices();
    return;
  }

  const providerArg = process.argv.find((a) => a.startsWith("--provider="))?.split("=")[1];
  const provider: "elevenlabs" | "gemini" =
    providerArg === "elevenlabs" || providerArg === "gemini"
      ? providerArg
      : process.env.ELEVENLABS_API_KEY?.trim()
        ? "elevenlabs"
        : "gemini";

  if (provider === "elevenlabs" && !process.env.ELEVENLABS_API_KEY?.trim()) {
    console.error("Erro: defina ELEVENLABS_API_KEY no arquivo .env antes de rodar com ElevenLabs.");
    process.exit(1);
  }
  if (provider === "gemini" && !process.env.GEMINI_API_KEY?.trim()) {
    console.error("Erro: defina GEMINI_API_KEY no arquivo .env antes de rodar com Gemini.");
    process.exit(1);
  }

  const isSample = args.has("--sample");
  const force = args.has("--force");
  const delayArg = process.argv.find((a) => a.startsWith("--delay="));
  const delayMs = delayArg ? Number.parseInt(delayArg.split("=")[1], 10) : provider === "elevenlabs" ? 150 : 2500;
  const concArg = process.argv.find((a) => a.startsWith("--concurrency="));
  const concurrency = Math.max(
    1,
    concArg ? Number.parseInt(concArg.split("=")[1], 10) : provider === "elevenlabs" ? 3 : 1
  );

  mkdirSync(OUT_DIR, { recursive: true });
  const manifest: Record<string, string> = existsSync(MANIFEST_PATH)
    ? (JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as Record<string, string>)
    : {};

  const all = collectAllStaticLines();
  const targets = isSample ? pickSample(all) : all;

  const modelLabel =
    provider === "elevenlabs"
      ? process.env.TTS_ELEVENLABS_MODEL || "eleven_v4"
      : process.env.TTS_GEMINI_MODEL || "gemini-2.5-flash-preview-tts";

  console.log(
    `[tts] provider=${provider} | modo=${isSample ? "sample" : "full"} | alvo=${targets.length} falas (total estático=${all.length}) | modelo=${modelLabel} | concurrency=${concurrency}`
  );

  let generated = 0;
  let skipped = 0;
  let quotaReached = false;
  let nextIdx = 0;

  async function worker() {
    while (!quotaReached) {
      const i = nextIdx++;
      if (i >= targets.length) return;
      const t = targets[i];
      const relUrl = `/audio/lines/${t.id}.mp3`;
      const outFile = path.join(OUT_DIR, `${t.id}.mp3`);

      if (!force && existsSync(outFile) && manifest[t.key] === relUrl) {
        skipped++;
        continue;
      }

      let raw: Awaited<ReturnType<typeof generateWithRetry>>;
      try {
        raw = await generateWithRetry(t, provider);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (isDailyQuotaError(msg)) {
          quotaReached = true;
          console.log(`[tts] cota atingida em "${t.id}": interrompendo com segurança.\n  detalhe: ${msg.slice(0, 300)}`);
          return;
        }
        throw err;
      }

      if (raw.mimeType.toLowerCase().includes("mpeg") || raw.mimeType.toLowerCase().includes("mp3")) {
        writeFileSync(outFile, raw.data);
      } else {
        encodePcmToMp3(raw.data, raw.sampleRate, outFile);
      }

      manifest[t.key] = relUrl;
      writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
      generated++;
      console.log(`[${generated + skipped}/${targets.length}] ${t.who} (${t.mood}) -> ${t.id}.mp3 ok (${raw.sampleRate}Hz)`);

      if (delayMs > 0) await sleep(delayMs);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  console.log(
    `[tts] concluído: ${generated} gerados, ${skipped} já existentes, ${Object.keys(manifest).length}/${all.length} no manifesto${quotaReached ? " (pausado por limite de cota — rode novamente após recarregar)" : ""}.`
  );
}

main().catch((err) => {
  console.error("[tts] erro fatal:", err);
  process.exit(1);
});
