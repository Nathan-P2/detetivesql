import { CHAPTERS, MISSIONS } from "./chapters";
import { TRAITS, type Trait } from "./types";

/** Only facts are stored; experience, stars, rank and medals are always worked out from them. */
export interface Save {
  name: string;
  look: Look;
  /** Furthest chapter open; CHAPTERS.length + 1 when the campaign is over. */
  chapter: number;
  /** Next step of each chapter, by chapter number. */
  steps: Record<number, number>;
  missions: Record<string, { hints: number; misses: number; stars: number }>;
  /** Confrontations and the final accusation. `best` is the fewest misses in a finished one. */
  confronts: Record<string, { misses: number; best: number | null }>;
  choices: Record<string, Trait>;
  perks: PerkId[];
  ending: string | null;
  endings: string[];
  queries: number;
  tampered: boolean;
  notes: string;
  history: string[];
  voices: boolean;
  sfx: boolean;
  rate: number;
}

export interface Look {
  skin: number;
  hair: number;
  tone: number;
}

export const NEW_SAVE: Save = {
  name: "",
  look: { skin: 1, hair: 0, tone: 0 },
  chapter: 1,
  steps: {},
  missions: {},
  confronts: {},
  choices: {},
  perks: [],
  ending: null,
  endings: [],
  queries: 0,
  tampered: false,
  notes: "",
  history: [],
  voices: false,
  sfx: true,
  rate: 1,
};

export const RANKS = [
  { name: "Auxiliar de Arquivo", xp: 0 },
  { name: "Agente de 3ª Classe", xp: 200 },
  { name: "Agente de 2ª Classe", xp: 500 },
  { name: "Agente de 1ª Classe", xp: 900 },
  { name: "Detetive", xp: 1400 },
  { name: "Detetive Especial", xp: 2000 },
];
export const FINAL_RANK = "Chefe da S.Q.L.";

export const PERKS = {
  olho: { name: "Olho clínico", text: "A célula com a resposta fica marcada no papel da Matilde." },
  rascunho: { name: "Rascunho pronto", text: "Cada missão começa com o esqueleto da pergunta já escrito." },
  caderno: { name: "Caderno decifrado", text: "A primeira anotação do Silva, em cada missão, não custa estrela." },
  sangue: { name: "Sangue-frio", text: "O primeiro palpite errado, em cada missão, não custa estrela." },
  labia: { name: "Lábia", text: "Nos confrontos, metade das provas que não servem some da mesa." },
  memoria: { name: "Memória de arquivo", text: "Cada coluna das gavetas mostra exemplos do que tem dentro." },
} as const;
export type PerkId = keyof typeof PERKS;

export const ACCUSE_ID = "8.y";

export function starsFor(log: { hints: number; misses: number }, perks: readonly PerkId[]): number {
  const hints = Math.max(0, log.hints - (perks.includes("caderno") ? 1 : 0));
  const misses = Math.max(0, log.misses - (perks.includes("sangue") ? 1 : 0));
  return Math.max(1, 3 - hints - misses);
}

export const missionXp = (stars: number) => [0, 50, 75, 100][stars] ?? 0;

export function confrontXp(id: string, misses: number): number {
  return id === ACCUSE_ID ? Math.max(100, 300 - 50 * misses) : Math.max(50, 150 - 25 * misses);
}

export function xpOf(save: Save): number {
  const missions = Object.values(save.missions).reduce((sum, m) => sum + missionXp(m.stars), 0);
  const confronts = Object.entries(save.confronts).reduce(
    (sum, [id, c]) => sum + (c.best === null ? 0 : confrontXp(id, c.best)),
    0
  );
  return missions + confronts;
}

export const isFinished = (save: Save) => save.chapter > CHAPTERS.length;

export function rankOf(save: Save) {
  const xp = xpOf(save);
  const index = RANKS.findLastIndex((r) => xp >= r.xp);
  const next = RANKS[index + 1];
  return {
    index,
    xp,
    name: isFinished(save) ? FINAL_RANK : RANKS[index].name,
    next: next ?? null,
    /** From 0 to 1, how far into the current rank. */
    progress: next ? (xp - RANKS[index].xp) / (next.xp - RANKS[index].xp) : 1,
  };
}

/** The player's clothes follow the career: shirt, vest, trench coat and, at the top, the badge. */
export const outfitFor = (rank: number) => [0, 1, 1, 2, 2, 3][rank];
export const outfitOf = (save: Save) => (isFinished(save) ? 3 : outfitFor(rankOf(save).index));

/** Every rank after the first one gives a skill; the ceremony waits until it is chosen. */
export const owesPerk = (save: Save) => rankOf(save).index > save.perks.length;

export function traitsOf(save: Save): { trait: Trait; count: number }[] {
  const picks = Object.values(save.choices);
  return TRAITS.map((trait) => ({ trait, count: picks.filter((p) => p === trait).length })).sort(
    (a, b) => b.count - a.count
  );
}

/** Evidence the player has by this chapter. A replay does not get papers from the future. */
export const cluesUpTo = (save: Save, chapter: number) =>
  MISSIONS.filter((m) => parseInt(m.id, 10) <= chapter && (save.missions[m.id]?.stars ?? 0) > 0);

export function chapterStars(save: Save, number: number) {
  const missions = MISSIONS.filter((m) => m.id.startsWith(`${number}.`));
  return {
    earned: missions.reduce((sum, m) => sum + (save.missions[m.id]?.stars ?? 0), 0),
    total: missions.length * 3,
  };
}

const cleanConfronts = (save: Save) => Object.values(save.confronts).filter((c) => c.best === 0).length;
const fullChapters = (save: Save) =>
  CHAPTERS.filter(({ number }) => {
    const { earned, total } = chapterStars(save, number);
    return earned === total;
  }).length;

export const MEDALS: { id: string; name: string; text: string; secret?: boolean; won: (save: Save) => boolean }[] = [
  { id: "degrau", name: "Primeiro plantão", text: "Sobreviver à primeira noite no porão.", won: (s) => s.chapter > 1 },
  { id: "estrelas", name: "Sem borrão", text: "Três estrelas em todas as missões de um capítulo.", won: (s) => fullChapters(s) >= 1 },
  { id: "mesa", name: "Sem piscar", text: "Vencer um confronto sem errar nenhuma prova.", won: (s) => cleanConfronts(s) >= 1 },
  { id: "rato", name: "Rato de arquivo", text: "Fazer cem perguntas à Matilde.", won: (s) => s.queries >= 100 },
  { id: "carbono", name: "Segunda via", text: "Descobrir o que falta.", won: (s) => s.chapter > 7 },
  { id: "caso", name: "Caso encerrado", text: "Fechar a ficha do Barão do Cais.", won: isFinished },
  { id: "finais", name: "Duas edições", text: "Ver os dois finais.", won: (s) => s.endings.length >= 2 },
  { id: "leve", name: "Mão leve", text: "Tentar apagar uma ficha do arquivo. Que coisa feia.", secret: true, won: (s) => s.tampered },
];
