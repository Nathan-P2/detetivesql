/** Synthesized 1954-noir sound effects via Web Audio API (no external audio assets, zero latency). */

export type SfxKind =
  | "clueFound"
  | "stamp"
  | "missionWin"
  | "confrontWin"
  | "lieBroken"
  | "rankUp"
  | "chapterDone"
  | "medal"
  | "traitGain"
  | "queryRun"
  | "queryError"
  | "wrongAnswer"
  | "unprinted"
  | "confrontMiss"
  | "hint";

export interface SfxOptions {
  /** When false, playback is skipped. Defaults to true. */
  enabled?: boolean;
  /** Number of stars earned (1–3) for `missionWin` star chimes. */
  stars?: number;
}

type AudioContextCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let unavailable = false;

const MASTER_GAIN = 0.36;

function getContext(): AudioContext | null {
  if (ctx) return ctx;
  if (unavailable || typeof window === "undefined") return null;

  const AudioCtx: AudioContextCtor | undefined =
    window.AudioContext ?? (window as Window & { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!AudioCtx) {
    unavailable = true;
    return null;
  }

  try {
    ctx = new AudioCtx();
    return ctx;
  } catch {
    unavailable = true;
    return null;
  }
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) return noiseBuffer;
  const length = Math.floor(ac.sampleRate * 0.5);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buffer;
  return buffer;
}

interface ToneSpec {
  type: OscillatorType;
  freq: number;
  endFreq?: number;
  start: number;
  duration: number;
  gain: number;
  attack?: number;
  cutoff?: number;
}

function playTone(ac: AudioContext, dest: AudioNode, spec: ToneSpec) {
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = spec.type;
  osc.frequency.setValueAtTime(spec.freq, spec.start);
  if (spec.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, spec.endFreq), spec.start + spec.duration);
  }

  const attack = spec.attack ?? 0.008;
  env.gain.setValueAtTime(0.0001, spec.start);
  env.gain.linearRampToValueAtTime(spec.gain, spec.start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, spec.start + spec.duration);

  if (spec.cutoff !== undefined) {
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(spec.cutoff, spec.start);
    osc.connect(filter).connect(env).connect(dest);
  } else {
    osc.connect(env).connect(dest);
  }

  osc.start(spec.start);
  osc.stop(spec.start + spec.duration + 0.02);
}

interface NoiseSpec {
  start: number;
  duration: number;
  gain: number;
  filterType: BiquadFilterType;
  freq: number;
  endFreq?: number;
  q?: number;
}

function playNoise(ac: AudioContext, dest: AudioNode, spec: NoiseSpec) {
  const src = ac.createBufferSource();
  src.buffer = getNoiseBuffer(ac);

  const filter = ac.createBiquadFilter();
  filter.type = spec.filterType;
  filter.frequency.setValueAtTime(spec.freq, spec.start);
  if (spec.endFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, spec.endFreq), spec.start + spec.duration);
  }
  if (spec.q !== undefined) filter.Q.setValueAtTime(spec.q, spec.start);

  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, spec.start);
  env.gain.linearRampToValueAtTime(spec.gain, spec.start + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, spec.start + spec.duration);

  src.connect(filter).connect(env).connect(dest);
  src.start(spec.start);
  src.stop(spec.start + spec.duration + 0.02);
}

/** Warm vibraphone/bell note (fundamental sine + soft harmonic overtone). */
function playChime(ac: AudioContext, dest: AudioNode, freq: number, start: number, duration: number, gain: number) {
  playTone(ac, dest, { type: "sine", freq, start, duration, gain, attack: 0.006 });
  playTone(ac, dest, { type: "triangle", freq: freq * 2, start, duration: duration * 0.45, gain: gain * 0.22, attack: 0.004 });
}

/** Heavy rubber stamp thump on paper. */
function playStampThump(ac: AudioContext, dest: AudioNode, start: number) {
  playNoise(ac, dest, { start, duration: 0.055, gain: 0.55, filterType: "lowpass", freq: 520 });
  playTone(ac, dest, { type: "sine", freq: 135, endFreq: 44, start, duration: 0.095, gain: 0.7, attack: 0.003 });
}

function synthesize(ac: AudioContext, dest: AudioNode, kind: SfxKind, options?: SfxOptions) {
  const t = ac.currentTime;

  switch (kind) {
    case "stamp": {
      playStampThump(ac, dest, t);
      break;
    }

    case "clueFound": {
      // Crisp warm noir discovery arpeggio (F#5 → A5 → C#6).
      playChime(ac, dest, 739.99, t, 0.26, 0.32);
      playChime(ac, dest, 880.0, t + 0.075, 0.28, 0.34);
      playChime(ac, dest, 1108.73, t + 0.15, 0.44, 0.38);
      break;
    }

    case "missionWin": {
      // Stamp thump + warm noir resolution + star chimes synced to reward.css (360ms + i * 170ms).
      playStampThump(ac, dest, t);
      const chord = [293.66, 369.99, 440.0, 554.37]; // Dmaj7
      chord.forEach((f, i) => {
        playTone(ac, dest, {
          type: "triangle",
          freq: f,
          start: t + 0.07 + i * 0.035,
          duration: 0.52,
          gain: 0.16,
          cutoff: 1600,
        });
      });

      const stars = Math.max(0, Math.min(3, options?.stars ?? 3));
      const starNotes = [880.0, 1108.73, 1318.51]; // A5, C#6, E6
      for (let i = 0; i < stars; i++) {
        const at = t + 0.36 + i * 0.17;
        playChime(ac, dest, starNotes[i], at, 0.38, 0.36);
        if (i === 2) {
          // Subtle extra sparkle for a 3-star finish.
          playChime(ac, dest, 1760.0, at + 0.06, 0.45, 0.2);
        }
      }
      break;
    }

    case "confrontWin": {
      // Stamp thump + warm brass/vibes major-9th cadence.
      playStampThump(ac, dest, t);
      const notes = [293.66, 369.99, 440.0, 554.37, 659.25];
      notes.forEach((f, i) => {
        playChime(ac, dest, f, t + 0.09 + i * 0.065, 0.55, 0.28);
      });
      break;
    }

    case "lieBroken": {
      // Dramatic gavel hit + tense noir brass sting.
      playNoise(ac, dest, { start: t, duration: 0.07, gain: 0.6, filterType: "bandpass", freq: 720, q: 1.2 });
      playTone(ac, dest, { type: "sine", freq: 115, endFreq: 38, start: t, duration: 0.13, gain: 0.75, attack: 0.003 });
      for (const f of [146.83, 220.0, 349.23, 554.37]) {
        playTone(ac, dest, { type: "sawtooth", freq: f, start: t + 0.025, duration: 0.42, gain: 0.14, attack: 0.012, cutoff: 1350 });
      }
      break;
    }

    case "rankUp": {
      // Ceremonial 4-note ascending noir fanfare (D4 → F#4 → A4 → D5).
      const fanfare = [
        { f: 293.66, at: 0.0, dur: 0.24 },
        { f: 369.99, at: 0.14, dur: 0.24 },
        { f: 440.0, at: 0.28, dur: 0.26 },
        { f: 587.33, at: 0.44, dur: 0.72 },
      ];
      for (const n of fanfare) {
        playTone(ac, dest, { type: "sawtooth", freq: n.f, start: t + n.at, duration: n.dur, gain: 0.16, attack: 0.015, cutoff: 1450 });
        playChime(ac, dest, n.f * 2, t + n.at, n.dur * 0.9, 0.2);
      }
      // Warm supporting fifth on the final chord.
      playChime(ac, dest, 880.0, t + 0.46, 0.68, 0.22);
      break;
    }

    case "chapterDone": {
      // Crisp newspaper snap + mellow closing noir chord (Gmaj7).
      playNoise(ac, dest, { start: t, duration: 0.08, gain: 0.32, filterType: "bandpass", freq: 1900, endFreq: 900, q: 1.4 });
      const notes = [392.0, 493.88, 587.33, 739.99];
      notes.forEach((f, i) => {
        playChime(ac, dest, f, t + 0.08 + i * 0.07, 0.62, 0.25);
      });
      break;
    }

    case "medal": {
      // Shimmering metallic badge clink.
      playChime(ac, dest, 1318.51, t, 0.34, 0.26);
      playChime(ac, dest, 1975.53, t + 0.07, 0.38, 0.22);
      playChime(ac, dest, 2637.02, t + 0.14, 0.48, 0.18);
      break;
    }

    case "traitGain": {
      // Soft wooden/marimba tick.
      playTone(ac, dest, { type: "sine", freq: 783.99, start: t, duration: 0.11, gain: 0.22, attack: 0.004 });
      playTone(ac, dest, { type: "triangle", freq: 1174.66, start: t + 0.04, duration: 0.12, gain: 0.14, attack: 0.004 });
      break;
    }

    case "queryRun": {
      // Subtle 1954 teletype double-click.
      playNoise(ac, dest, { start: t, duration: 0.018, gain: 0.22, filterType: "bandpass", freq: 2400, q: 2.2 });
      playNoise(ac, dest, { start: t + 0.04, duration: 0.022, gain: 0.18, filterType: "bandpass", freq: 1850, q: 2.0 });
      break;
    }

    case "queryError": {
      // Mechanical jam clunk + low dissonant buzz ("A Matilde engasgou").
      playNoise(ac, dest, { start: t, duration: 0.05, gain: 0.45, filterType: "bandpass", freq: 640, q: 1.6 });
      playTone(ac, dest, { type: "sawtooth", freq: 155.56, endFreq: 138.59, start: t + 0.02, duration: 0.24, gain: 0.26, cutoff: 580 });
      playTone(ac, dest, { type: "triangle", freq: 146.83, endFreq: 130.81, start: t + 0.02, duration: 0.24, gain: 0.26, cutoff: 520 });
      break;
    }

    case "wrongAnswer": {
      // Muted noir two-note descending "nope" (Bb3 → F3).
      playTone(ac, dest, { type: "sawtooth", freq: 233.08, start: t, duration: 0.14, gain: 0.22, attack: 0.01, cutoff: 700 });
      playTone(ac, dest, { type: "sawtooth", freq: 174.61, endFreq: 164.81, start: t + 0.13, duration: 0.24, gain: 0.24, attack: 0.01, cutoff: 620 });
      break;
    }

    case "unprinted": {
      // Gentle cautionary wood-block double-tap (E4 → D4).
      playTone(ac, dest, { type: "triangle", freq: 329.63, start: t, duration: 0.11, gain: 0.24, attack: 0.005, cutoff: 1200 });
      playTone(ac, dest, { type: "triangle", freq: 293.66, start: t + 0.12, duration: 0.14, gain: 0.24, attack: 0.005, cutoff: 1100 });
      break;
    }

    case "confrontMiss": {
      // Heavy muffled thud + minor-second drop (deflection/rejection).
      playNoise(ac, dest, { start: t, duration: 0.06, gain: 0.35, filterType: "lowpass", freq: 420 });
      playTone(ac, dest, { type: "triangle", freq: 196.0, start: t + 0.01, duration: 0.15, gain: 0.28, cutoff: 650 });
      playTone(ac, dest, { type: "sawtooth", freq: 185.0, endFreq: 155.56, start: t + 0.13, duration: 0.26, gain: 0.2, cutoff: 560 });
      break;
    }

    case "hint": {
      // Soft paper flip / notebook rustle.
      playNoise(ac, dest, { start: t, duration: 0.11, gain: 0.22, filterType: "bandpass", freq: 1400, endFreq: 2600, q: 1.1 });
      break;
    }
  }
}

/** Plays a short synthesized sound effect. Safe to call on SSR or when audio is blocked. */
export function playSfx(kind: SfxKind, options?: SfxOptions): void {
  if (options?.enabled === false) return;
  const ac = getContext();
  if (!ac) return;

  const trigger = () => {
    try {
      const master = ac.createGain();
      master.gain.setValueAtTime(MASTER_GAIN, ac.currentTime);
      master.connect(ac.destination);
      synthesize(ac, master, kind, options);
    } catch {
      // Ignore Web Audio scheduling errors in restricted environments.
    }
  };

  if (ac.state === "suspended") {
    void ac.resume().then(trigger, () => {});
  } else {
    trigger();
  }
}
