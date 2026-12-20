import type { Chapter, MissionStep } from "../types";
import { chapter1 } from "./ch1";
import { chapter2 } from "./ch2";
import { chapter3 } from "./ch3";
import { chapter4 } from "./ch4";
import { chapter5 } from "./ch5";
import { chapter6 } from "./ch6";
import { chapter7 } from "./ch7";
import { chapter8 } from "./ch8";

export const CHAPTERS: Chapter[] = [
  chapter1, chapter2, chapter3, chapter4, chapter5, chapter6, chapter7, chapter8,
];

export const MISSIONS: MissionStep[] = CHAPTERS.flatMap((c) =>
  c.steps.filter((s): s is MissionStep => s.kind === "mission")
);

export const MISSION_BY_ID = new Map(MISSIONS.map((m) => [m.id, m]));
