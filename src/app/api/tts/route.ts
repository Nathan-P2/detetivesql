import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { CAST, NARRATOR_VOICE, type CastId } from "@/lib/campaign/cast";

const audioCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 60;
const MAX_TEXT = 400;

function voiceOf(who: unknown) {
  if (who === "narra") return NARRATOR_VOICE;
  return typeof who === "string" && Object.hasOwn(CAST, who) ? CAST[who as CastId].voice : null;
}

/** "+6%" at 1.5x becomes "+59%". */
function speedUp(base: string, rate: unknown): string {
  const factor = rate === 1.5 || rate === 2 ? rate : 1;
  const percent = Math.round((1 + parseInt(base, 10) / 100) * factor * 100 - 100);
  return `${percent >= 0 ? "+" : ""}${percent}%`;
}

const audio = (buffer: Buffer) =>
  new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=3600" },
  });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const voice = voiceOf(body?.who);
  const text = typeof body?.text === "string" ? body.text.replace(/[`*<>&]/g, " ").trim().slice(0, MAX_TEXT) : "";
  if (!voice || !text) {
    return NextResponse.json({ error: "Informe quem fala e o texto." }, { status: 400 });
  }

  const rate = speedUp(voice.rate, body.rate);
  const key = `${voice.id}|${voice.pitch}|${rate}|${text}`;
  const cached = audioCache.get(key);
  if (cached) return audio(cached);

  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice.id, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate, pitch: voice.pitch });
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) chunks.push(Buffer.from(chunk));
    const buffer = Buffer.concat(chunks);
    if (buffer.length === 0) throw new Error("Áudio vazio.");

    if (audioCache.size >= MAX_CACHE_ENTRIES) audioCache.delete(audioCache.keys().next().value!);
    audioCache.set(key, buffer);
    return audio(buffer);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Falha ao gerar a voz." }, { status: 502 });
  } finally {
    tts.close();
  }
}
