import type { CastId } from "./cast";
import type { TechniqueId } from "./manual";

export const PLACES = [
  "rua", "gabinete", "porao", "galeria", "atelie", "clube", "interrogatorio", "beco", "doca", "hotel",
] as const;
export type PlaceId = (typeof PLACES)[number];

export const MOODS = ["neutro", "feliz", "bravo", "triste", "surpreso", "desconfiado", "medo"] as const;
export type Mood = (typeof MOODS)[number];

export const TRAITS = ["razao", "empatia", "ironia"] as const;
export type Trait = (typeof TRAITS)[number];

export interface Line {
  who: CastId | "narra";
  mood: Mood;
  text: string;
  /** On the phone, or written on paper, instead of standing in the room. */
  via?: "tel" | "nota";
}

export interface Choice {
  options: { trait: Trait; text: string; reply: Line[] }[];
}

export type Beat = { place: PlaceId } | Line | Choice;

export interface SceneStep {
  kind: "scene";
  id: string;
  script: string;
}

export interface MissionStep {
  kind: "mission";
  id: string;
  title: string;
  from: CastId;
  /** New technique, shown as a lesson beside the mission. */
  teaches?: TechniqueId;
  brief: string;
  question: string;
  format: string;
  /** Clickable fragments that write the first query with the player. */
  pieces?: string[];
  answer: string[];
  /** Silva's notebook: a nudge, a skeleton with blanks, the whole query. */
  hints: [string, string, string];
  clue: { title: string; text: string };
}

export interface Lie {
  mood: Mood;
  text: string;
  /** Missions whose clue breaks this lie. */
  proofs: string[];
  /** What the suspect answers to a proof that does not fit. */
  deflect: string;
  broken: string;
}

export interface ConfrontStep {
  kind: "confront";
  id: string;
  who: CastId;
  place: PlaceId;
  intro: string;
  lies: Lie[];
  outro: string;
}

export interface AccuseStep {
  kind: "accuse";
  id: string;
  intro: string;
  suspects: CastId[];
  culprit: CastId;
  slots: { label: string; question: string; proofs: string[] }[];
  outro: string;
}

export interface Ending {
  id: string;
  label: string;
  text: string;
  headline: Headline;
  script: string;
}

export interface EndingStep {
  kind: "ending";
  id: string;
  intro: string;
  endings: Ending[];
  epilogue: string;
}

export type Step = SceneStep | MissionStep | ConfrontStep | AccuseStep | EndingStep;

export interface Headline {
  title: string;
  deck: string;
  briefs: string[];
}

export interface Chapter {
  number: number;
  title: string;
  when: string;
  /** One line on the board, before the chapter is played. */
  teaser: string;
  place: PlaceId;
  steps: Step[];
  headline: Headline;
}
