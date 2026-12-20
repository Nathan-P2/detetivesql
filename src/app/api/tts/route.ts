import { NextResponse } from "next/server";
import { CAST, NARRATOR_VOICE, type CastId } from "@/lib/campaign/cast";
import { normalizeSpeechText } from "@/lib/tts/normalize";
import { resolveProsody } from "@/lib/tts/prosody";
import { activeProviderName, synthesizeSpeech } from "@/lib/tts/provider";

const audioCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 400;
const MAX_TEXT = 400;

function voiceOf(who: unknown) {
  if (who === "narra") return NARRATOR_VOICE;
  return typeof who === "string" && Object.hasOwn(CAST, who) ? CAST[who as CastId].voice : null;
}

function getCached(key: string): Buffer | undefined {
  const cached = audioCache.get(key);
  if (!cached) return undefined;
  // True LRU: move accessed key to most-recently-used position.
  audioCache.delete(key);
  audioCache.set(key, cached);
  return cached;
}

function setCached(key: string, value: Buffer): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) audioCache.delete(oldestKey);
  }
  audioCache.set(key, value);
}

const audio = (buffer: Buffer) =>
  new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=3600" },
  });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const voice = voiceOf(body?.who);
  const rawText = typeof body?.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
  const normalizedText = normalizeSpeechText(rawText);
  if (!voice || !normalizedText) {
    return NextResponse.json({ error: "Informe quem fala e o texto." }, { status: 400 });
  }

  const prosody = resolveProsody(voice, body?.mood);
  const provider = activeProviderName();
  const key = `${provider}|${prosody.voiceId}|${prosody.pitch}|${prosody.rate}|${prosody.volume}|${normalizedText}`;
  const cached = getCached(key);
  if (cached) return audio(cached);

  try {
    const buffer = await synthesizeSpeech({
      voiceId: prosody.voiceId,
      text: normalizedText,
      pitch: prosody.pitch,
      rate: prosody.rate,
      volume: prosody.volume,
      mood: prosody.mood,
    });
    setCached(key, buffer);
    return audio(buffer);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Falha ao gerar a voz." },
      { status: 502 }
    );
  }
}
