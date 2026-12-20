export interface CastMember {
  name: string;
  short: string;
  role: string;
  bio: string;
  /** Edge voice for the line reader. */
  voice: { id: string; pitch: string; rate: string };
}

const ANTONIO = "pt-BR-AntonioNeural";
const FRANCISCA = "pt-BR-FranciscaNeural";
const THALITA = "pt-BR-ThalitaMultilingualNeural";
const DUARTE = "pt-PT-DuarteNeural";

export const CAST = {
  voce: {
    name: "Você",
    short: "Você",
    role: "Detetive da S.Q.L.",
    bio: "Veio da capital com uma mala e uma carta de transferência.",
    voice: { id: THALITA, pitch: "-4Hz", rate: "+6%" },
  },
  iris: {
    name: "Íris Fontoura",
    short: "Íris",
    role: "Arquivista",
    bio: "Trinta e quatro anos no porão. Sabe onde está cada papel e de quem é cada silêncio.",
    voice: { id: FRANCISCA, pitch: "-14Hz", rate: "-6%" },
  },
  rangel: {
    name: "Augusto Rangel",
    short: "Rangel",
    role: "Comissário da 4ª",
    bio: "Chefe da delegacia há quase trinta anos. Ri alto, aperta a mão forte e se aposenta no sábado.",
    voice: { id: ANTONIO, pitch: "-18Hz", rate: "-2%" },
  },
  clara: {
    name: "Clara Salles",
    short: "Clara",
    role: "Repórter da Gazeta",
    bio: "Escreve rápido, dorme pouco e fotografa quem entra e quem sai.",
    voice: { id: THALITA, pitch: "+8Hz", rate: "+12%" },
  },
  bruno: {
    name: "Bruno Marchetti",
    short: "Bruno",
    role: "Chefe de segurança",
    bio: "O Sombra. Já cumpriu pena. Fala pouco e paga o que deve.",
    voice: { id: ANTONIO, pitch: "-26Hz", rate: "-10%" },
  },
  vance: {
    name: "Arthur Vance",
    short: "Vance",
    role: "Curador da Lumière",
    bio: "Gravata-borboleta, sobrenome importado e uma galeria que vive de aparência.",
    voice: { id: DUARTE, pitch: "+4Hz", rate: "+2%" },
  },
  helena: {
    name: "Helena Vasconcelos",
    short: "Helena",
    role: "Restauradora",
    bio: "Conserta o que os outros estragam e assina tudo o que faz.",
    voice: { id: FRANCISCA, pitch: "-4Hz", rate: "+2%" },
  },
  otavio: {
    name: "Otávio Mendes",
    short: "Otávio",
    role: "Colecionador",
    bio: "Apresenta quem quer vender a quem quer comprar. Nunca pergunta o que há na caixa.",
    voice: { id: ANTONIO, pitch: "+6Hz", rate: "-14%" },
  },
  vitor: {
    name: "Vitor Kael",
    short: "Vitor",
    role: "Relojoeiro",
    bio: "Cuida de relógios, fechaduras e do alarme da galeria.",
    voice: { id: ANTONIO, pitch: "+16Hz", rate: "+10%" },
  },
  silva: {
    name: "Tomás Silva",
    short: "Silva",
    role: "Detetive desaparecido",
    bio: "Sentava na sua cadeira. Deixou um caderno.",
    voice: { id: ANTONIO, pitch: "-8Hz", rate: "-6%" },
  },
} as const satisfies Record<string, CastMember>;

export type CastId = keyof typeof CAST;

export const NARRATOR_VOICE = { id: ANTONIO, pitch: "-10Hz", rate: "-4%" };
