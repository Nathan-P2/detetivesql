import { MOODS, type Mood } from "@/lib/campaign/types";

export interface VoiceProfile {
  id: string;
  pitch: string;
  rate: string;
}

export interface ResolvedProsody {
  voiceId: string;
  pitch: string;
  rate: string;
  volume: string;
  mood: Mood;
}

export const PROSODY_BOUNDS = {
  pitchHz: { min: -8, max: 8 },
  ratePct: { min: -14, max: 12 },
  volumePct: { min: -6, max: 8 },
} as const;

interface MoodOffset {
  pitchHz: number;
  ratePct: number;
  volumePct: number;
}

const MOOD_OFFSETS: Record<Mood, MoodOffset> = {
  neutro: { pitchHz: 0, ratePct: 0, volumePct: 0 },
  feliz: { pitchHz: 2, ratePct: 3, volumePct: 2 },
  bravo: { pitchHz: 2, ratePct: 4, volumePct: 6 },
  triste: { pitchHz: -2, ratePct: -5, volumePct: -4 },
  surpreso: { pitchHz: 3, ratePct: 3, volumePct: 3 },
  desconfiado: { pitchHz: -1, ratePct: -4, volumePct: -2 },
  medo: { pitchHz: -2, ratePct: -5, volumePct: -5 },
};

const MOOD_SET: ReadonlySet<string> = new Set(MOODS);

export function parseMood(value: unknown): Mood {
  return typeof value === "string" && MOOD_SET.has(value) ? (value as Mood) : "neutro";
}

function parseNumber(value: string): number {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function formatSigned(value: number, unit: "Hz" | "%"): string {
  return `${value >= 0 ? "+" : ""}${value}${unit}`;
}

/**
 * Combines a character's base voice profile with subtle, strictly clamped
 * mood offsets so neural voices remain natural and free of vocoder artifacts.
 */
export function resolveProsody(base: VoiceProfile, mood?: Mood | unknown): ResolvedProsody {
  const safeMood = parseMood(mood);
  const offset = MOOD_OFFSETS[safeMood];

  const pitchHz = clamp(
    parseNumber(base.pitch) + offset.pitchHz,
    PROSODY_BOUNDS.pitchHz.min,
    PROSODY_BOUNDS.pitchHz.max
  );
  const ratePct = clamp(
    parseNumber(base.rate) + offset.ratePct,
    PROSODY_BOUNDS.ratePct.min,
    PROSODY_BOUNDS.ratePct.max
  );
  const volumePct = clamp(
    offset.volumePct,
    PROSODY_BOUNDS.volumePct.min,
    PROSODY_BOUNDS.volumePct.max
  );

  return {
    voiceId: base.id,
    pitch: formatSigned(pitchHz, "Hz"),
    rate: formatSigned(ratePct, "%"),
    volume: formatSigned(volumePct, "%"),
    mood: safeMood,
  };
}
