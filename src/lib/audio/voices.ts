import type { Line, Mood } from "@/lib/campaign/types";
import rawManifest from "./manifest.json";

const STATIC_AUDIO = rawManifest as Record<string, string>;

type Who = Line["who"];
type Via = Line["via"];

export interface SpeakOptions {
  mood?: Mood;
  via?: Via;
}

interface TimbreProfile {
  /** Low-shelf gain (dB) at 220 Hz for warmth/body. */
  low: number;
  /** Mid peaking gain (dB) at 1600 Hz for clarity/presence. */
  mid: number;
  /** High-shelf gain (dB) at 4500 Hz for crispness vs. softness. */
  high: number;
}

interface AudioGraph {
  ctx: AudioContext;
  source: MediaElementAudioSourceNode;
  lowShelf: BiquadFilterNode;
  midPeak: BiquadFilterNode;
  highShelf: BiquadFilterNode;
  phoneHighPass: BiquadFilterNode;
  phoneLowPass: BiquadFilterNode;
  phonePeak: BiquadFilterNode;
}

type PitchPreservingAudio = HTMLAudioElement & {
  preservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
  mozPreservesPitch?: boolean;
};

type AudioContextCtor = typeof AudioContext;

const MAX_CACHE_ENTRIES = 80;
const MIN_RATE = 0.5;
const MAX_RATE = 2.5;

const TIMBRE: Record<Who, TimbreProfile> = {
  narra: { low: 2.5, mid: 0.5, high: -1.0 },
  voce: { low: 0.0, mid: 1.5, high: 0.5 },
  iris: { low: 1.0, mid: -0.5, high: -2.5 },
  rangel: { low: 3.0, mid: 1.0, high: -1.0 },
  clara: { low: -1.0, mid: 2.0, high: 2.0 },
  bruno: { low: 3.5, mid: -1.0, high: -2.0 },
  vance: { low: -0.5, mid: 2.0, high: 1.0 },
  helena: { low: 0.5, mid: 1.5, high: 0.0 },
  otavio: { low: 1.5, mid: 1.5, high: -0.5 },
  vitor: { low: -1.5, mid: 2.5, high: 1.5 },
  silva: { low: 1.5, mid: 0.0, high: -2.5 },
};

const lines = new Map<string, Promise<string>>();
const resolvedUrls = new Map<string, string>();
const deferredRevocations = new Set<string>();

let player: HTMLAudioElement | null = null;
let graph: AudioGraph | null = null;
let graphUnavailable = false;
let activeUrl: string | null = null;
let currentRate = 1;
let turn = 0;

function clampRate(rate: number): number {
  if (!Number.isFinite(rate)) return 1;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, rate));
}

function applyPlaybackRate(audio: HTMLAudioElement, rate: number) {
  const safeRate = clampRate(rate);
  const el = audio as PitchPreservingAudio;
  if ("preservesPitch" in el) el.preservesPitch = true;
  if ("webkitPreservesPitch" in el) el.webkitPreservesPitch = true;
  if ("mozPreservesPitch" in el) el.mozPreservesPitch = true;
  el.defaultPlaybackRate = safeRate;
  el.playbackRate = safeRate;
}

function revokeOrDefer(url: string) {
  if (!url.startsWith("blob:")) return;
  if (url === activeUrl) {
    deferredRevocations.add(url);
    return;
  }
  URL.revokeObjectURL(url);
}

function flushDeferredRevocations() {
  for (const url of deferredRevocations) {
    if (url !== activeUrl) {
      URL.revokeObjectURL(url);
      deferredRevocations.delete(url);
    }
  }
}

function evictOverflow() {
  while (lines.size > MAX_CACHE_ENTRIES) {
    const oldestKey = lines.keys().next().value;
    if (oldestKey === undefined) break;
    lines.delete(oldestKey);
    const oldUrl = resolvedUrls.get(oldestKey);
    if (oldUrl) {
      resolvedUrls.delete(oldestKey);
      revokeOrDefer(oldUrl);
    }
  }
}

function getAudioGraph(audio: HTMLAudioElement): AudioGraph | null {
  if (graph) return graph;
  if (graphUnavailable || typeof window === "undefined") return null;

  const AudioCtx: AudioContextCtor | undefined =
    window.AudioContext ?? (window as Window & { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!AudioCtx) {
    graphUnavailable = true;
    return null;
  }

  try {
    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(audio);

    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.value = 220;

    const midPeak = ctx.createBiquadFilter();
    midPeak.type = "peaking";
    midPeak.frequency.value = 1600;
    midPeak.Q.value = 1.0;

    const highShelf = ctx.createBiquadFilter();
    highShelf.type = "highshelf";
    highShelf.frequency.value = 4500;

    const phoneHighPass = ctx.createBiquadFilter();
    phoneHighPass.type = "highpass";

    const phoneLowPass = ctx.createBiquadFilter();
    phoneLowPass.type = "lowpass";

    const phonePeak = ctx.createBiquadFilter();
    phonePeak.type = "peaking";
    phonePeak.frequency.value = 1800;
    phonePeak.Q.value = 1.2;

    source
      .connect(lowShelf)
      .connect(midPeak)
      .connect(highShelf)
      .connect(phoneHighPass)
      .connect(phoneLowPass)
      .connect(phonePeak)
      .connect(ctx.destination);

    graph = { ctx, source, lowShelf, midPeak, highShelf, phoneHighPass, phoneLowPass, phonePeak };
    return graph;
  } catch {
    graphUnavailable = true;
    return null;
  }
}

function configureAudioGraph(audioGraph: AudioGraph, who: Who, via?: Via) {
  const profile = TIMBRE[who];
  audioGraph.lowShelf.gain.value = profile.low;
  audioGraph.midPeak.gain.value = profile.mid;
  audioGraph.highShelf.gain.value = profile.high;

  if (via === "tel") {
    audioGraph.phoneHighPass.frequency.value = 350;
    audioGraph.phoneHighPass.Q.value = 0.8;
    audioGraph.phoneLowPass.frequency.value = 3200;
    audioGraph.phoneLowPass.Q.value = 0.8;
    audioGraph.phonePeak.gain.value = 4.0;
  } else {
    audioGraph.phoneHighPass.frequency.value = 20;
    audioGraph.phoneHighPass.Q.value = 0.707;
    audioGraph.phoneLowPass.frequency.value = Math.min(20000, audioGraph.ctx.sampleRate * 0.45);
    audioGraph.phoneLowPass.Q.value = 0.707;
    audioGraph.phonePeak.gain.value = 0;
  }
}

function speakWithBrowserFallback(text: string, rate: number) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "pt-BR";
  utterance.rate = clampRate(rate);
  const voices = speechSynthesis.getVoices();
  const ptVoice =
    voices.find((v) => v.lang.toLowerCase() === "pt-br") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("pt"));
  if (ptVoice) utterance.voice = ptVoice;
  speechSynthesis.speak(utterance);
}

/** Updates playback speed immediately without restarting the current line. */
export function setVoiceRate(rate: number) {
  currentRate = clampRate(rate);
  if (player) applyPlaybackRate(player, currentRate);
}

/** Asks for a line ahead of time, so the next one starts as soon as the player moves on. */
export function prepareLine(who: Who, text: string, options?: SpeakOptions): Promise<string> {
  const mood: Mood = options?.mood ?? "neutro";
  const key = `${who}|${mood}|${text}`;
  const staticUrl = STATIC_AUDIO[key];
  if (staticUrl) return Promise.resolve(staticUrl);

  const existing = lines.get(key);
  if (existing) {
    // Refresh LRU position.
    lines.delete(key);
    lines.set(key, existing);
    return existing;
  }

  const pending = fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ who, text, mood, via: options?.via }),
  }).then(async (response) => {
    if (!response.ok) throw new Error(`voz: ${response.status}`);
    const objectUrl = URL.createObjectURL(await response.blob());
    if (lines.get(key) === pending) {
      resolvedUrls.set(key, objectUrl);
    } else {
      deferredRevocations.add(objectUrl);
    }
    return objectUrl;
  });

  pending.catch(() => {
    if (lines.get(key) === pending) {
      lines.delete(key);
      resolvedUrls.delete(key);
    }
  });

  lines.set(key, pending);
  evictOverflow();
  return pending;
}

export async function speakLine(who: Who, text: string, rate: number, options?: SpeakOptions): Promise<void> {
  hushVoices();
  currentRate = clampRate(rate);
  const mine = ++turn;

  let url: string;
  try {
    url = await prepareLine(who, text, options);
  } catch {
    // Network / TTS API failure: fall back to browser speechSynthesis.
    if (mine !== turn) return;
    speakWithBrowserFallback(text, currentRate);
    return;
  }

  if (mine !== turn) return;

  try {
    player ??= new Audio();
    const audioGraph = getAudioGraph(player);
    if (audioGraph) {
      configureAudioGraph(audioGraph, who, options?.via);
      if (audioGraph.ctx.state === "suspended") {
        await audioGraph.ctx.resume().catch(() => {});
      }
      if (mine !== turn) return;
    }

    activeUrl = url;
    flushDeferredRevocations();
    player.src = url;
    applyPlaybackRate(player, currentRate);
    await player.play();
  } catch (err) {
    // Do not fall back to robotic speechSynthesis on autoplay blocks or interrupted playback.
    if (err instanceof DOMException && (err.name === "AbortError" || err.name === "NotAllowedError")) {
      return;
    }
  }
}

export function hushVoices() {
  turn++;
  if (player) {
    player.pause();
    try {
      player.currentTime = 0;
    } catch {
      // Ignore if media has not loaded yet.
    }
  }
  activeUrl = null;
  flushDeferredRevocations();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
}
