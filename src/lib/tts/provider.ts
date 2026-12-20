import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { Mood } from "@/lib/campaign/types";
import { escapeXml } from "./normalize";

export type TtsProviderName = "openai" | "azure" | "edge";

export interface SynthesizeRequest {
  voiceId: string;
  text: string;
  pitch: string;
  rate: string;
  volume: string;
  mood?: Mood;
}

const EDGE_CONNECT_TIMEOUT_MS = 10_000;
const EDGE_SYNTHESIS_TIMEOUT_MS = 15_000;
const HTTP_TIMEOUT_MS = 15_000;

const MOOD_INSTRUCTIONS: Record<Mood, string> = {
  neutro: "tom calmo e natural de rádio-teatro noir brasileiro",
  feliz: "tom levemente caloroso e satisfeito, sem exageros",
  bravo: "tom firme, tenso e contido, com irritação controlada",
  triste: "tom melancólico, mais lento e contido",
  surpreso: "tom levemente espantado e atento",
  desconfiado: "tom cauteloso, cético e pausado",
  medo: "tom baixo, apreensivo e hesitante",
};

export function activeProviderName(): TtsProviderName {
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.AZURE_SPEECH_KEY?.trim() && process.env.AZURE_SPEECH_REGION?.trim()) return "azure";
  return "edge";
}

function openAiVoiceFor(voiceId: string): string {
  if (voiceId.includes("Francisca")) return "coral";
  if (voiceId.includes("Duarte")) return "echo";
  return "onyx";
}

function voiceLocaleFor(voiceId: string): string {
  const match = voiceId.match(/^([a-z]{2}-[A-Z]{2})-/);
  return match ? match[1] : "pt-BR";
}

async function synthesizeWithOpenAI(req: SynthesizeRequest): Promise<Buffer> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const model = process.env.TTS_OPENAI_MODEL?.trim() || "gpt-4o-mini-tts";
  const moodHint = MOOD_INSTRUCTIONS[req.mood ?? "neutro"];
  const accent = req.voiceId.startsWith("pt-PT-")
    ? "Fale em português europeu refinado e natural."
    : "Fale em português brasileiro natural de anos 1950, sem sotaque estrangeiro.";

  const response = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      voice: openAiVoiceFor(req.voiceId),
      input: req.text,
      instructions: `${accent} Use ${moodHint}.`,
      response_format: "mp3",
    }),
    signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`OpenAI TTS falhou (${response.status})${detail ? `: ${detail.slice(0, 120)}` : ""}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0) throw new Error("Áudio vazio.");
  return buffer;
}

async function synthesizeWithAzure(req: SynthesizeRequest): Promise<Buffer> {
  const key = process.env.AZURE_SPEECH_KEY!.trim();
  const region = process.env.AZURE_SPEECH_REGION!.trim();
  const locale = voiceLocaleFor(req.voiceId);
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${locale}"><voice name="${escapeXml(req.voiceId)}"><prosody pitch="${escapeXml(req.pitch)}" rate="${escapeXml(req.rate)}" volume="${escapeXml(req.volume)}">${escapeXml(req.text)}</prosody></voice></speak>`;

  const response = await fetch(
    `https://${encodeURIComponent(region)}.tts.speech.microsoft.com/cognitiveservices/v1`,
    {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,
        "User-Agent": "detetiveai-tts",
      },
      body: ssml,
      signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Azure TTS falhou (${response.status})${detail ? `: ${detail.slice(0, 120)}` : ""}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0) throw new Error("Áudio vazio.");
  return buffer;
}

async function synthesizeWithEdgeOnce(req: SynthesizeRequest): Promise<Buffer> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: EDGE_CONNECT_TIMEOUT_MS,
    synthesisTimeoutMs: EDGE_SYNTHESIS_TIMEOUT_MS,
  });

  try {
    await tts.setMetadata(req.voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(escapeXml(req.text), {
      pitch: req.pitch,
      rate: req.rate,
      volume: req.volume,
    });
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);
    if (buffer.length === 0) throw new Error("Áudio vazio.");
    return buffer;
  } finally {
    tts.close();
  }
}

async function synthesizeWithEdge(req: SynthesizeRequest): Promise<Buffer> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await synthesizeWithEdgeOnce(req);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Falha ao gerar a voz.");
}

export async function synthesizeSpeech(req: SynthesizeRequest): Promise<Buffer> {
  const provider = activeProviderName();
  if (provider === "openai") return synthesizeWithOpenAI(req);
  if (provider === "azure") return synthesizeWithAzure(req);
  return synthesizeWithEdge(req);
}
