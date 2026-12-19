import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { stripMarkdownForSpeech } from "@/lib/audio/narrator";

const audioCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 20;

function mapRateToProsody(rate?: number): string {
  if (rate === 1.5) return "+50%";
  if (rate === 2) return "+100%";
  return "+0%";
}

export async function POST(request: Request) {
  let tts: MsEdgeTTS | null = null;
  try {
    const body = await request.json().catch(() => ({}));
    const rawText = typeof body?.text === "string" ? body.text : "";
    const rate = typeof body?.rate === "number" ? body.rate : 0.92;
    const voice =
      typeof body?.voice === "string" && body.voice.trim()
        ? body.voice.trim()
        : "pt-BR-AntonioNeural";

    const cleanText = stripMarkdownForSpeech(rawText).slice(0, 2500);
    if (!cleanText) {
      return NextResponse.json(
        { error: "Texto vazio para narração." },
        { status: 400 }
      );
    }

    const rateStr = mapRateToProsody(rate);
    const cacheKey = `${voice}:${rateStr}:${cleanText}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      return new Response(new Uint8Array(cached), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(cleanText, {
      rate: rateStr,
      pitch: "-8Hz",
    });

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on("end", () => resolve());
      audioStream.on("error", (err: Error) => reject(err));
    });

    const audioBuffer = Buffer.concat(chunks);
    if (audioBuffer.length === 0) {
      throw new Error("Áudio gerado vazio.");
    }

    if (audioCache.size >= MAX_CACHE_ENTRIES) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(cacheKey, audioBuffer);

    return new Response(new Uint8Array(audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Falha ao sintetizar áudio.",
      },
      { status: 502 }
    );
  } finally {
    tts?.close();
  }
}
