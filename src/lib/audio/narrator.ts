export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function getPortugueseVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices.filter((v) => v.lang.toLowerCase().startsWith("pt"));
}

export function pickDefaultNoirVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const ptBr = voices.filter((v) => v.lang.toLowerCase().includes("pt-br"));
  const pool = ptBr.length > 0 ? ptBr : voices;

  const preferredMaleNames = [
    "antonio",
    "felipe",
    "daniel",
    "fabio",
    "humberto",
    "ricardo",
    "eddy",
    "reed",
    "rocko",
  ];
  for (const name of preferredMaleNames) {
    const match = pool.find((v) => v.name.toLowerCase().includes(name));
    if (match) return match;
  }

  const femaleNames = ["luciana", "maria", "francisca", "thalita", "vitoria"];
  const nonFemale = pool.find(
    (v) => !femaleNames.some((f) => v.name.toLowerCase().includes(f))
  );
  return nonFemale ?? pool[0] ?? null;
}

export function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/[_#>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
