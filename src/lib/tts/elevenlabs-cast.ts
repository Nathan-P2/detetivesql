import type { Line, Mood } from "@/lib/campaign/types";
import type { SpeakerId } from "./gemini-cast";

export interface ElevenLabsVoiceProfile {
  /** Official ElevenLabs premade voice ID (available on every account). */
  voiceId: string;
  /** Human-readable name for logging/debugging. */
  name: string;
  /** Base voice_settings tuned to the character. */
  stability: number;
  similarityBoost: number;
  style: number;
  speed: number;
}

/**
 * 11 distinct ElevenLabs premade voices mapped to the noir cast.
 * Any character can be overridden via ELEVENLABS_VOICE_<WHO> (e.g. ELEVENLABS_VOICE_RANGEL).
 */
export const ELEVENLABS_CAST: Record<SpeakerId, ElevenLabsVoiceProfile> = {
  narra: {
    voiceId: "JBFqnCBsd6RMkjVDRZzb", // George — warm, deep, narrative
    name: "George",
    stability: 0.45,
    similarityBoost: 0.78,
    style: 0.35,
    speed: 0.96,
  },
  voce: {
    voiceId: "EXAVITQu4vr4xnSDxMaL", // Sarah — mature, reassuring, natural
    name: "Sarah",
    stability: 0.45,
    similarityBoost: 0.75,
    style: 0.25,
    speed: 1.0,
  },
  iris: {
    voiceId: "Xb7hH8MSUJpSbSDYk0k2", // Alice — mature, calm, experienced
    name: "Alice",
    stability: 0.5,
    similarityBoost: 0.78,
    style: 0.3,
    speed: 0.94,
  },
  rangel: {
    voiceId: "pqHfZKP75CvOlQylNhV4", // Bill — older, deep, gravelly veteran
    name: "Bill",
    stability: 0.42,
    similarityBoost: 0.8,
    style: 0.4,
    speed: 0.93,
  },
  clara: {
    voiceId: "cgSgspJ2msm6clMCkdW9", // Jessica — expressive, agile, young
    name: "Jessica",
    stability: 0.38,
    similarityBoost: 0.75,
    style: 0.45,
    speed: 1.06,
  },
  bruno: {
    voiceId: "N2lVS1w4EtoT3dr4eOWO", // Callum — hoarse, intense, low
    name: "Callum",
    stability: 0.48,
    similarityBoost: 0.8,
    style: 0.35,
    speed: 0.92,
  },
  vance: {
    voiceId: "onwK4e9ZLuTAKqWW03F9", // Daniel — refined, theatrical, articulate
    name: "Daniel",
    stability: 0.45,
    similarityBoost: 0.78,
    style: 0.45,
    speed: 1.0,
  },
  helena: {
    voiceId: "pFZP5JQG7iQjIQuC4Bku", // Lily — warm, poised, cultured
    name: "Lily",
    stability: 0.5,
    similarityBoost: 0.78,
    style: 0.3,
    speed: 0.98,
  },
  otavio: {
    voiceId: "iP95p4xoKVk53GoZ742B", // Chris — smooth, calm, persuasive
    name: "Chris",
    stability: 0.48,
    similarityBoost: 0.75,
    style: 0.3,
    speed: 0.94,
  },
  vitor: {
    voiceId: "IKne3meq5aSn9XLyUdCD", // Charlie — higher-energy, tense
    name: "Charlie",
    stability: 0.35,
    similarityBoost: 0.75,
    style: 0.45,
    speed: 1.05,
  },
  silva: {
    voiceId: "bIHbv24MWmeRgasZH58o", // Will — intimate, tired, reflective
    name: "Will",
    stability: 0.45,
    similarityBoost: 0.75,
    style: 0.35,
    speed: 0.93,
  },
};

const MOOD_DELTA: Record<Mood, { stability: number; style: number; speed: number; v3Tag?: string }> = {
  neutro: { stability: 0, style: 0, speed: 0 },
  feliz: { stability: -0.05, style: 0.1, speed: 0.02 },
  bravo: { stability: -0.1, style: 0.2, speed: 0.04, v3Tag: "[angry]" },
  triste: { stability: 0.05, style: 0.1, speed: -0.05, v3Tag: "[sad]" },
  surpreso: { stability: -0.1, style: 0.15, speed: 0.04, v3Tag: "[surprised]" },
  desconfiado: { stability: 0.05, style: 0.1, speed: -0.04 },
  medo: { stability: -0.12, style: 0.15, speed: -0.04, v3Tag: "[nervous]" },
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Number(v.toFixed(2))));

export function resolveElevenLabsConfig(who: SpeakerId | undefined, mood: Mood = "neutro", via?: Line["via"]) {
  const speaker: SpeakerId = who ?? "narra";
  const base = ELEVENLABS_CAST[speaker] ?? ELEVENLABS_CAST.narra;
  const envOverride = process.env[`ELEVENLABS_VOICE_${speaker.toUpperCase()}`]?.trim();
  const delta = MOOD_DELTA[mood] ?? MOOD_DELTA.neutro;

  return {
    voiceId: envOverride || base.voiceId,
    name: base.name,
    v3Tag: via === "nota" ? "[whispers]" : delta.v3Tag,
    settings: {
      stability: clamp(base.stability + delta.stability, 0.2, 0.85),
      similarity_boost: clamp(base.similarityBoost, 0.5, 0.95),
      style: clamp(base.style + delta.style, 0, 0.85),
      use_speaker_boost: true,
      speed: clamp(base.speed + delta.speed, 0.8, 1.15),
    },
  };
}
