import type { CastId } from "./cast";
import { readScript } from "./screenplay";
import type { Beat, Chapter, Mood, PlaceId, Step } from "./types";

export interface Actor {
  who: CastId;
  mood: Mood;
}

export interface Stage {
  place: PlaceId;
  left: Actor | null;
  right: Actor | null;
}

/** Who stands where after the beat `at`. Two people fit: a newcomer takes the place of whoever has been quiet. */
export function stageAt(beats: Beat[], at: number, start: PlaceId): Stage {
  let stage: Stage = { place: start, left: null, right: null };
  let last: "left" | "right" = "right";
  for (const beat of beats.slice(0, at + 1)) {
    if ("place" in beat) {
      stage = { place: beat.place, left: null, right: null };
      continue;
    }
    if (!("who" in beat) || beat.who === "narra" || beat.via) continue;
    if (stage.left?.who === beat.who) last = "left";
    else if (stage.right?.who === beat.who) last = "right";
    else if (beat.who === "voce") last = "left";
    else if (!stage.right) last = "right";
    else if (!stage.left) last = "left";
    else last = last === "left" ? "right" : "left";
    stage = { ...stage, [last]: { who: beat.who, mood: beat.mood } };
  }
  return stage;
}

/** Every script of a step, in the order it is played. */
export function scriptsOf(step: Step): string[] {
  switch (step.kind) {
    case "scene":
      return [step.script];
    case "mission":
      return [];
    case "confront":
      return [`@${step.place}`, step.intro, ...step.lies.map((lie) => lie.broken), step.outro];
    case "accuse":
      return [step.intro, step.outro];
    case "ending":
      return [step.intro, ...step.endings.map((ending) => ending.script), step.epilogue];
  }
}

/** Where the story is when a step begins: a script without a place goes on where the last one stopped. */
export function placeBefore(chapter: Chapter, index: number): PlaceId {
  const beats = chapter.steps.slice(0, index).flatMap(scriptsOf).flatMap(readScript);
  return beats.findLast((beat) => "place" in beat)?.place ?? chapter.place;
}

/** Everyone the player has already talked to, in order of appearance. */
export function peopleMet(chapters: Chapter[], steps: Record<number, number>, furthest: number): CastId[] {
  const met = new Set<CastId>();
  for (const { number, steps: all } of chapters) {
    const seen = number < furthest ? all : all.slice(0, steps[number] ?? 0);
    for (const step of seen) {
      if (step.kind === "mission") met.add(step.from);
      if (step.kind === "confront") met.add(step.who);
      for (const beat of scriptsOf(step).flatMap(readScript)) if ("who" in beat && beat.who !== "narra") met.add(beat.who);
    }
  }
  met.delete("voce");
  return [...met];
}
