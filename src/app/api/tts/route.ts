import { NextResponse } from "next/server";
import { CAST, NARRATOR_VOICE, type CastId } from "@/lib/campaign/cast";
import type { Line } from "@/lib/campaign/types";
import type { SpeakerId } from "@/lib/tts/gemini-cast";
import { normalizeSpeechText } from "@/lib/tts/normalize";
import { resolveProsody } from "@/lib/tts/prosody";
import { activeProviderName, synthesizeSpeech, type SynthesizeResult } from "@/lib/tts/provider";

const audioCache = new Map<string, SynthesizeResult>();
const MAX_CACHE_ENTRIES = 400;
const MAX_TEXT = 400;

function speakerOf(who: unknown): SpeakerId | null {
  if (who === "narra") return "narra";
  return typeof who === "string" && Object.hasOwn(CAST, who) ? (who as CastId) : null;
}

function voiceOf(speaker: SpeakerId) {
  return speaker === "narra" ? NARRATOR_VOICE : CAST[speaker].voice;
}

function parseVia(via: unknown): Line["via"] {
  return via === "tel" || via === "nota" ? via : undefined;
}

function getCached(key: string): SynthesizeResult | undefined {
  const cached = audioCache.get(key);
  if (!cached) return undefined;
  // True LRU: move accessed key to most-recently-used position.
  audioCache.delete(key);
  audioCache.set(key, cached);
  return cached;
}

function setCached(key: string, value: SynthesizeResult): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) audioCache.delete(oldestKey);
  }
  audioCache.set(key, value);
}

const audio = (result: SynthesizeResult) =>
  new Response(new Uint8Array(result.buffer), {
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "public, max-age=3600",
      "X-TTS-Provider": result.provider,
    },
  });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const speaker = speakerOf(body?.who);
  const rawText = typeof body?.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
  const normalizedText = normalizeSpeechText(rawText);
  if (!speaker || !normalizedText) {
    return NextResponse.json({ error: "Informe quem fala e o texto." }, { status: 400 });
  }

  const voice = voiceOf(speaker);
  const via = parseVia(body?.via);
  const prosody = resolveProsody(voice, body?.mood);
  const provider = activeProviderName();
  const key = `${provider}|${speaker}|${via ?? ""}|${prosody.voiceId}|${prosody.pitch}|${prosody.rate}|${prosody.volume}|${normalizedText}`;
  const cached = getCached(key);
  if (cached) return audio(cached);

  try {
    const result = await synthesizeSpeech({
      who: speaker,
      voiceId: prosody.voiceId,
      text: normalizedText,
      pitch: prosody.pitch,
      rate: prosody.rate,
      volume: prosody.volume,
      mood: prosody.mood,
      via,
    });
    setCached(key, result);
    return audio(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Falha ao gerar a voz." },
      { status: 502 }
    );
  }
}
