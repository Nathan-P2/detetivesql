import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { Line, Mood } from "@/lib/campaign/types";
import { resolveElevenLabsConfig } from "./elevenlabs-cast";
import { buildGeminiPrompt, geminiProfileFor, pcmToWav, type SpeakerId } from "./gemini-cast";
import { escapeXml } from "./normalize";

export type TtsProviderName = "elevenlabs" | "gemini" | "openai" | "azure" | "edge";

export interface SynthesizeRequest {
  who?: SpeakerId;
  voiceId: string;
  text: string;
  pitch: string;
  rate: string;
  volume: string;
  mood?: Mood;
  via?: Line["via"];
}

export interface SynthesizeResult {
  buffer: Buffer;
  contentType: string;
  provider: TtsProviderName;
}

const EDGE_CONNECT_TIMEOUT_MS = 10_000;
const EDGE_SYNTHESIS_TIMEOUT_MS = 15_000;
const HTTP_TIMEOUT_MS = 20_000;
const GEMINI_TIMEOUT_MS = 30_000;

const MOOD_INSTRUCTIONS: Record<Mood, string> = {
  neutro: "tom calmo e natural de rádio-teatro noir brasileiro",
  feliz: "tom levemente caloroso e satisfeito, sem exageros",
  bravo: "tom firme, tenso e contido, com irritação controlada",
  triste: "tom melancólico, mais lento e contido",
  surpreso: "tom levemente espantado e atento",
  desconfiado: "tom cauteloso e cético, mas em ritmo natural de conversa",
  medo: "tom baixo, apreensivo e hesitante",
};

export function activeProviderName(): TtsProviderName {
  const forced = process.env.TTS_PROVIDER?.trim().toLowerCase();
  if (
    forced === "elevenlabs" ||
    forced === "gemini" ||
    forced === "openai" ||
    forced === "azure" ||
    forced === "edge"
  ) {
    return forced;
  }
  if (process.env.ELEVENLABS_API_KEY?.trim()) return "elevenlabs";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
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

export interface GeminiRawAudio {
  data: Buffer;
  mimeType: string;
  sampleRate: number;
}

/**
 * Calls Gemini 2.5 TTS (`generateContent` with `responseModalities: ["AUDIO"]`) and returns raw PCM/audio bytes.
 */
export async function synthesizeGeminiRaw(req: {
  who?: SpeakerId;
  text: string;
  mood?: Mood;
  via?: Line["via"];
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
}): Promise<GeminiRawAudio> {
  const apiKey = (req.apiKey ?? process.env.GEMINI_API_KEY)?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY não configurada.");

  const model = (req.model ?? process.env.TTS_GEMINI_MODEL)?.trim() || "gemini-2.5-flash-preview-tts";
  const profile = geminiProfileFor(req.who);
  const prompt = buildGeminiPrompt(req.who, req.text, req.mood ?? "neutro", req.via);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: profile.voiceName },
            },
          },
        },
      }),
      signal: AbortSignal.timeout(req.timeoutMs ?? GEMINI_TIMEOUT_MS),
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Gemini TTS falhou (${response.status})${detail ? `: ${detail.slice(0, 1200)}` : ""}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> };
    }>;
  };
  const inline = payload.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!inline?.data) throw new Error("Gemini TTS retornou resposta sem áudio.");

  const data = Buffer.from(inline.data, "base64");
  if (data.length === 0) throw new Error("Gemini TTS retornou áudio vazio.");

  const mimeType = inline.mimeType || "audio/L16;codec=pcm;rate=24000";
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number.parseInt(rateMatch[1], 10) : 24000;

  return { data, mimeType, sampleRate };
}

async function synthesizeWithGemini(req: SynthesizeRequest): Promise<SynthesizeResult> {
  const raw = await synthesizeGeminiRaw({
    who: req.who,
    text: req.text,
    mood: req.mood,
    via: req.via,
  });

  if (raw.mimeType.toLowerCase().includes("mpeg") || raw.mimeType.toLowerCase().includes("mp3")) {
    return { buffer: raw.data, contentType: "audio/mpeg", provider: "gemini" };
  }
  if (raw.mimeType.toLowerCase().includes("wav")) {
    return { buffer: raw.data, contentType: "audio/wav", provider: "gemini" };
  }
  // Gemini TTS returns raw 16-bit signed LE mono PCM (audio/L16;codec=pcm;rate=24000).
  return { buffer: pcmToWav(raw.data, raw.sampleRate, 1, 16), contentType: "audio/wav", provider: "gemini" };
}

async function synthesizeWithOpenAI(req: SynthesizeRequest): Promise<SynthesizeResult> {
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
  return { buffer, contentType: "audio/mpeg", provider: "openai" };
}

async function synthesizeWithAzure(req: SynthesizeRequest): Promise<SynthesizeResult> {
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
  return { buffer, contentType: "audio/mpeg", provider: "azure" };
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

async function synthesizeWithEdge(req: SynthesizeRequest): Promise<SynthesizeResult> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const buffer = await synthesizeWithEdgeOnce(req);
      return { buffer, contentType: "audio/mpeg", provider: "edge" };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Falha ao gerar a voz.");
}

export async function synthesizeWithElevenLabs(req: {
  who?: SpeakerId;
  text: string;
  mood?: Mood;
  via?: Line["via"];
  apiKey?: string;
  model?: string;
}): Promise<SynthesizeResult> {
  const apiKey = (req.apiKey ?? process.env.ELEVENLABS_API_KEY)?.trim();
  if (!apiKey) throw new Error("ELEVENLABS_API_KEY não configurada.");

  const modelId = (req.model ?? process.env.TTS_ELEVENLABS_MODEL)?.trim() || "eleven_v4";
  const cfg = resolveElevenLabsConfig(req.who, req.mood ?? "neutro", req.via);
  const supportsTags = modelId.startsWith("eleven_v3") || modelId.startsWith("eleven_v4");
  const spokenText = supportsTags && cfg.v3Tag ? `${cfg.v3Tag} ${req.text}` : req.text;

  // eleven_v3 uses discrete stability buckets (0.0, 0.5, 1.0); other models accept continuous 0..1.
  const voiceSettings = modelId.startsWith("eleven_v3")
    ? {
        stability: cfg.settings.stability < 0.42 ? 0.0 : 0.5,
        similarity_boost: cfg.settings.similarity_boost,
        use_speaker_boost: true,
      }
    : cfg.settings;

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(cfg.voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: spokenText,
        model_id: modelId,
        language_code: "pt",
        voice_settings: voiceSettings,
      }),
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`ElevenLabs TTS falhou (${response.status})${detail ? `: ${detail.slice(0, 180)}` : ""}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0) throw new Error("ElevenLabs TTS retornou áudio vazio.");
  return { buffer, contentType: "audio/mpeg", provider: "elevenlabs" };
}

export async function synthesizeSpeech(req: SynthesizeRequest): Promise<SynthesizeResult> {
  const provider = activeProviderName();
  if (provider === "elevenlabs") {
    try {
      return await synthesizeWithElevenLabs({
        who: req.who,
        text: req.text,
        mood: req.mood,
        via: req.via,
      });
    } catch {
      if (process.env.GEMINI_API_KEY?.trim()) {
        try {
          return await synthesizeWithGemini(req);
        } catch {
          return synthesizeWithEdge(req);
        }
      }
      return synthesizeWithEdge(req);
    }
  }
  if (provider === "gemini") {
    try {
      return await synthesizeWithGemini(req);
    } catch {
      // Graceful fallback to Edge TTS on runtime quota/rate-limit errors so gameplay never goes silent.
      return synthesizeWithEdge(req);
    }
  }
  if (provider === "openai") return synthesizeWithOpenAI(req);
  if (provider === "azure") return synthesizeWithAzure(req);
  return synthesizeWithEdge(req);
}
