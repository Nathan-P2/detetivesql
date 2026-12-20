/**
 * Pure pt-BR plain-text speech normalizer for dialogue lines.
 * Edge TTS rejects <sub>/<say-as>/<break>/<mstts:express-as>, so normalization
 * operates strictly on plain text before XML-escaping for SSML.
 */

const ORDINAL_FEM: Record<number, string> = {
  1: "primeira",
  2: "segunda",
  3: "terceira",
  4: "quarta",
  5: "quinta",
  6: "sexta",
  7: "sétima",
  8: "oitava",
  9: "nona",
  10: "décima",
};

const ORDINAL_MASC: Record<number, string> = {
  1: "primeiro",
  2: "segundo",
  3: "terceiro",
  4: "quarto",
  5: "quinto",
  6: "sexto",
  7: "sétimo",
  8: "oitavo",
  9: "nono",
  10: "décimo",
};

const DIGITS = [
  "zero",
  "um",
  "dois",
  "três",
  "quatro",
  "cinco",
  "seis",
  "sete",
  "oito",
  "nove",
] as const;

const UNITS_UNDER_20 = [
  "zero",
  "um",
  "dois",
  "três",
  "quatro",
  "cinco",
  "seis",
  "sete",
  "oito",
  "nove",
  "dez",
  "onze",
  "doze",
  "treze",
  "quatorze",
  "quinze",
  "dezesseis",
  "dezessete",
  "dezoito",
  "dezenove",
] as const;

const TENS: Record<number, string> = {
  20: "vinte",
  30: "trinta",
  40: "quarenta",
  50: "cinquenta",
};

const HOUR_WORDS: Record<number, string> = {
  0: "meia-noite",
  1: "uma",
  2: "duas",
  3: "três",
  4: "quatro",
  5: "cinco",
  6: "seis",
  7: "sete",
  8: "oito",
  9: "nove",
  10: "dez",
  11: "onze",
  12: "meio-dia",
  13: "treze",
  14: "quatorze",
  15: "quinze",
  16: "dezesseis",
  17: "dezessete",
  18: "dezoito",
  19: "dezenove",
  20: "vinte",
  21: "vinte e uma",
  22: "vinte e duas",
  23: "vinte e três",
};

const SQL_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bLEFT JOIN\b/g, "léft djóin"],
  [/\bINNER JOIN\b/g, "íner djóin"],
  [/\bJOIN\b/g, "djóin"],
  [/\bGROUP BY\b/g, "grúp bái"],
  [/\bORDER BY\b/g, "órder bái"],
  [/\bIS NOT NULL\b/g, "ís nót nul"],
  [/\bIS NULL\b/g, "ís nul"],
  [/\bNULL\b/g, "nul"],
  [/\bSUM\b/g, "sâm"],
  [/\bCOUNT\b/g, "cáunt"],
  [/\bSELECT\b/g, "seléct"],
  [/\bWHERE\b/g, "uér"],
];

function numberToPtBr(n: number): string {
  if (n < 20) return UNITS_UNDER_20[n];
  const ten = Math.floor(n / 10) * 10;
  const unit = n % 10;
  return unit === 0 ? TENS[ten] : `${TENS[ten]} e ${UNITS_UNDER_20[unit]}`;
}

function formatTimePtBr(hour: number, minute: number): string {
  const hourWord = HOUR_WORDS[hour];
  if (minute === 0) {
    if (hour === 0 || hour === 12) return hourWord;
    return `${hourWord} ${hour === 1 ? "hora" : "horas"}`;
  }
  return `${hourWord} e ${numberToPtBr(minute)}`;
}

/**
 * Escapes XML special characters so Edge/Azure SSML never breaks on `&`, `<`, or `>`.
 */
export function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Normalizes pt-BR dialogue text for natural neural TTS pronunciation.
 */
export function normalizeSpeechText(input: string): string {
  let text = input
    // Strip ASCII control characters (keep whitespace handled below)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    // Strip markdown formatting characters while preserving natural punctuation (, . ? ! ... : ; —)
    .replace(/[`*_~#]/g, "")
    // Collapse newlines/tabs into single spaces
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return "";

  // Abbreviations
  text = text
    .replace(/\bS\.Q\.L\./g, "Ésse Quê Éle")
    .replace(/\bV\.K\./g, "Vê Ká")
    .replace(/\bvol\./gi, "volume");

  // Ordinals 1ª–10ª and 1º–10º
  text = text.replace(/(?<!\d)(10|[1-9])([ªº])(?!\d)/g, (match, numStr: string, marker: string) => {
    const num = Number(numStr);
    const word = marker === "ª" ? ORDINAL_FEM[num] : ORDINAL_MASC[num];
    return word ?? match;
  });

  // Uppercase SQL keywords in dialogue (multi-word phrases before single tokens)
  for (const [pattern, spoken] of SQL_REPLACEMENTS) {
    text = text.replace(pattern, spoken);
  }

  // 24-hour times HH:MM (before leading-zero code normalization)
  text = text.replace(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/g, (_match, h: string, m: string) =>
    formatTimePtBr(Number(h), Number(m))
  );

  // Leading-zero codes / phone extensions (4+ digits starting with 0)
  text = text.replace(/(?<!\d)(0\d{3,})(?!\d)/g, (code) =>
    Array.from(code, (ch) => DIGITS[Number(ch)]).join(", ")
  );

  return text.replace(/\s+/g, " ").trim();
}
