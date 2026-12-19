import type { DetectiveCase } from "@/lib/ai/case-schema";
import { PILOT_CASE, PILOT_CASE_ID } from "./pilot-case";

const CASES_KEY = "detetive_sql_cases_v1";
const PROGRESS_KEY = "detetive_sql_progress_v1";

export interface QueryHistoryItem {
  sql: string;
  timestamp: string;
  rowCount: number;
}

export interface CaseProgress {
  caseId: string;
  currentChapter: 1 | 2 | 3 | 4;
  completedChapters: number[];
  solved: boolean;
  queriesRun: number;
  hintsUsed: number;
  queryHistory: QueryHistoryItem[];
  notes: string;
  startedAt: string;
  completedAt?: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function listSavedCases(): DetectiveCase[] {
  if (!isBrowser()) return [PILOT_CASE];
  try {
    const raw = window.localStorage.getItem(CASES_KEY);
    const parsed: DetectiveCase[] = raw ? JSON.parse(raw) : [];
    const withoutPilot = parsed.filter((c) => c.id !== PILOT_CASE_ID);
    return [PILOT_CASE, ...withoutPilot];
  } catch {
    return [PILOT_CASE];
  }
}

export function getCaseById(id: string): DetectiveCase | null {
  if (id === PILOT_CASE_ID) return PILOT_CASE;
  const all = listSavedCases();
  return all.find((c) => c.id === id) ?? null;
}

export function saveCase(caseData: DetectiveCase): void {
  if (!isBrowser()) return;
  if (caseData.id === PILOT_CASE_ID) return;
  const existing = listSavedCases().filter(
    (c) => c.id !== PILOT_CASE_ID && c.id !== caseData.id
  );
  const updated = [caseData, ...existing].slice(0, 20);
  window.localStorage.setItem(CASES_KEY, JSON.stringify(updated));
}

export function deleteSavedCase(id: string): void {
  if (!isBrowser() || id === PILOT_CASE_ID) return;
  const remaining = listSavedCases().filter(
    (c) => c.id !== PILOT_CASE_ID && c.id !== id
  );
  window.localStorage.setItem(CASES_KEY, JSON.stringify(remaining));

  try {
    const rawProg = window.localStorage.getItem(PROGRESS_KEY);
    if (rawProg) {
      const map: Record<string, CaseProgress> = JSON.parse(rawProg);
      delete map[id];
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage errors
  }
}

export function createInitialProgress(caseId: string): CaseProgress {
  return {
    caseId,
    currentChapter: 1,
    completedChapters: [],
    solved: false,
    queriesRun: 0,
    hintsUsed: 0,
    queryHistory: [],
    notes: "",
    startedAt: new Date().toISOString(),
  };
}

export function getProgress(caseId: string): CaseProgress {
  if (!isBrowser()) return createInitialProgress(caseId);
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createInitialProgress(caseId);
    const map: Record<string, CaseProgress> = JSON.parse(raw);
    return map[caseId] ?? createInitialProgress(caseId);
  } catch {
    return createInitialProgress(caseId);
  }
}

export function saveProgress(progress: CaseProgress): void {
  if (!isBrowser()) return;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    const map: Record<string, CaseProgress> = raw ? JSON.parse(raw) : {};
    map[progress.caseId] = progress;
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export function resetCaseProgress(caseId: string): CaseProgress {
  const fresh = createInitialProgress(caseId);
  saveProgress(fresh);
  return fresh;
}
