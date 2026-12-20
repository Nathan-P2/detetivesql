import type { Line } from "@/lib/campaign/types";

type Who = Line["who"];

const lines = new Map<string, Promise<string>>();
let player: HTMLAudioElement | null = null;
let turn = 0;

/** Asks for a line ahead of time, so the next one starts as soon as the player moves on. */
export function prepareLine(who: Who, text: string, rate: number): Promise<string> {
  const key = `${who}|${rate}|${text}`;
  let url = lines.get(key);
  if (!url) {
    url = fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ who, text, rate }),
    }).then(async (response) => {
      if (!response.ok) throw new Error(`voz: ${response.status}`);
      return URL.createObjectURL(await response.blob());
    });
    url.catch(() => lines.delete(key));
    lines.set(key, url);
  }
  return url;
}

export async function speakLine(who: Who, text: string, rate: number): Promise<void> {
  hushVoices();
  const mine = ++turn;
  try {
    const url = await prepareLine(who, text, rate);
    if (mine !== turn) return;
    player ??= new Audio();
    player.src = url;
    await player.play();
  } catch {
    // No network voice: the browser reads it, or the scene goes on in silence.
    if (mine !== turn || !("speechSynthesis" in window)) return;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "pt-BR";
    line.rate = rate;
    speechSynthesis.speak(line);
  }
}

export function hushVoices() {
  turn++;
  player?.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
