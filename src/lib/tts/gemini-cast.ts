import type { CastId } from "@/lib/campaign/cast";
import type { Line, Mood } from "@/lib/campaign/types";

export type SpeakerId = CastId | "narra";

export interface GeminiVoiceProfile {
  /** Official Gemini 2.5 TTS prebuilt voice name. */
  voiceName: string;
  /** Noir acting direction in pt-BR describing timbre, age, and cadence. */
  direction: string;
}

export const GEMINI_CAST: Record<SpeakerId, GeminiVoiceProfile> = {
  narra: {
    voiceName: "Charon",
    direction:
      "Atue como narrador de filme noir brasileiro dos anos 50: voz masculina grave, pausada, envolvente e cinematográfica, com pausas naturais na pontuação.",
  },
  voce: {
    voiceName: "Kore",
    direction:
      "Atue como uma detetive investigadora brasileira jovem e perspicaz: voz firme, natural, observadora e sem tom robótico.",
  },
  iris: {
    voiceName: "Aoede",
    direction:
      "Atue como Íris, uma arquivista brasileira madura que trabalha há 34 anos num porão: voz serena, experiente, levemente irônica e cadenciada.",
  },
  rangel: {
    voiceName: "Algenib",
    direction:
      "Atue como o Comissário Augusto Rangel, um senhor idoso de 65 anos prestes a se aposentar após trinta anos de delegacia: voz masculina muito grave, grossa, rouca, envelhecida e pesada, com timbre de homem mais velho, pausas marcadas e jeito ranzinza mas experiente.",
  },
  clara: {
    voiceName: "Leda",
    direction:
      "Atue como Clara, repórter jovem e incansável de jornal: voz feminina ágil, expressiva, curiosa e com ritmo um pouco mais acelerado.",
  },
  bruno: {
    voiceName: "Umbriel",
    direction:
      "Atue como Bruno Marchetti, ex-presidiário e chefe de segurança: voz masculina grave, seca, contida e intimidadora, falando sem pressa e com poucas palavras.",
  },
  vance: {
    voiceName: "Schedar",
    direction:
      "Atue como Arthur Vance, curador de galeria de arte afetado e cosmopolita: voz masculina polida, teatral, com dicção impecável e leve ar de superioridade.",
  },
  helena: {
    voiceName: "Vindemiatrix",
    direction:
      "Atue como Helena, restauradora de arte meticulosa: voz feminina culta, suave, precisa e levemente reservada.",
  },
  otavio: {
    voiceName: "Orus",
    direction:
      "Atue como Otávio Mendes, colecionador de arte misterioso: voz masculina macia, pausada, persuasiva e enigmática.",
  },
  vitor: {
    voiceName: "Puck",
    direction:
      "Atue como Vitor Kael, relojoeiro nervoso e detalhista: voz masculina mais aguda, tensa, acelerada e inquieta.",
  },
  silva: {
    voiceName: "Enceladus",
    direction:
      "Atue como Tomás Silva, detetive desaparecido deixando pistas: voz masculina cansada, íntima, baixa e grave, como quem fala em segredo.",
  },
};

const MOOD_ACTING: Record<Mood, string> = {
  neutro: "Emoção natural e conversacional, como diálogo real de cinema.",
  feliz: "Tom levemente satisfeito, caloroso ou com um sorriso sutil na voz.",
  bravo: "Tom firme, tenso, irritado e cortante, com ênfase dramática.",
  triste: "Tom melancólico, pesado, mais lento e contido.",
  surpreso: "Tom de surpresa genuína, alerta e reação imediata.",
  desconfiado: "Tom cético, cauteloso, semicerrado e investigativo.",
  medo: "Tom apreensivo, baixo, tenso e levemente hesitante.",
};

const VIA_ACTING: Record<NonNullable<Line["via"]>, string> = {
  tel: "Falando ao telefone com certa urgência e intimidade.",
  nota: "Lendo em voz baixa um bilhete escrito às pressas.",
};

export function geminiProfileFor(who?: SpeakerId): GeminiVoiceProfile {
  return GEMINI_CAST[who ?? "narra"] ?? GEMINI_CAST.narra;
}

export function buildGeminiPrompt(
  who: SpeakerId | undefined,
  text: string,
  mood: Mood = "neutro",
  via?: Line["via"]
): string {
  const profile = geminiProfileFor(who);
  const parts = [
    "Fale exclusivamente em português brasileiro natural (sem sotaque estrangeiro), lendo apenas a fala entre aspas sem acrescentar palavras.",
    profile.direction,
    MOOD_ACTING[mood] ?? MOOD_ACTING.neutro,
  ];
  if (via && VIA_ACTING[via]) parts.push(VIA_ACTING[via]);
  return `${parts.join(" ")}\n\n"${text}"`;
}

/**
 * Wraps raw 16-bit signed little-endian mono PCM (Gemini TTS output) in a standard 44-byte WAV header.
 */
export function pcmToWav(pcm: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
