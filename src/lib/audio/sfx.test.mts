import assert from "node:assert/strict";
import { test } from "node:test";
import { playSfx, type SfxKind } from "./sfx";

const ALL_SFX: SfxKind[] = [
  "clueFound",
  "stamp",
  "missionWin",
  "confrontWin",
  "lieBroken",
  "rankUp",
  "chapterDone",
  "medal",
  "traitGain",
  "queryRun",
  "queryError",
  "wrongAnswer",
  "unprinted",
  "confrontMiss",
  "hint",
];

function createStubAudioContext() {
  let oscCount = 0;
  let noiseCount = 0;

  const param = () => ({
    setValueAtTime: () => {},
    linearRampToValueAtTime: () => {},
    exponentialRampToValueAtTime: () => {},
  });

  const node = () => ({
    connect(target: unknown) {
      return target;
    },
  });

  class StubAudioContext {
    state: AudioContextState = "running";
    currentTime = 0;
    sampleRate = 44100;
    destination = node();

    resume() {
      this.state = "running";
      return Promise.resolve();
    }

    createGain() {
      return { ...node(), gain: param() };
    }

    createBiquadFilter() {
      return { ...node(), type: "lowpass", frequency: param(), Q: param() };
    }

    createOscillator() {
      oscCount++;
      return {
        ...node(),
        type: "sine",
        frequency: param(),
        start: () => {},
        stop: () => {},
      };
    }

    createBuffer(_channels: number, length: number, sampleRate: number) {
      const data = new Float32Array(length);
      return { sampleRate, getChannelData: () => data };
    }

    createBufferSource() {
      noiseCount++;
      return { ...node(), buffer: null, start: () => {}, stop: () => {} };
    }
  }

  return {
    StubAudioContext,
    counts: () => ({ oscCount, noiseCount }),
  };
}

test("playSfx is safe without window (SSR)", () => {
  assert.doesNotThrow(() => {
    for (const kind of ALL_SFX) playSfx(kind);
  });
});

test("playSfx synthesizes every effect and respects enabled=false", () => {
  const { StubAudioContext, counts } = createStubAudioContext();
  const prevWindow = globalThis.window;
  (globalThis as unknown as { window: { AudioContext: typeof StubAudioContext } }).window = {
    AudioContext: StubAudioContext,
  };

  try {
    playSfx("missionWin", { enabled: false, stars: 3 });
    assert.deepEqual(counts(), { oscCount: 0, noiseCount: 0 });

    for (const kind of ALL_SFX) {
      const before = counts();
      playSfx(kind, { enabled: true, stars: 3 });
      const after = counts();
      assert.ok(
        after.oscCount > before.oscCount || after.noiseCount > before.noiseCount,
        `expected ${kind} to schedule at least one oscillator or noise node`
      );
    }
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window: Window }).window = prevWindow;
    }
  }
});
