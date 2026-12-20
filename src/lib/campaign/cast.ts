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
const DUARTE = "pt-PT-DuarteNeural";

export const CAST = {
  voce: {
    name: "Você",
    short: "Você",
    role: "Detetive da S.Q.L.",
    bio: "Chegou da capital com uma mala, uma carta de transferência e olhos treinados para ler o que fica entre as linhas.",
    voice: { id: FRANCISCA, pitch: "+0Hz", rate: "+2%" },
  },
  iris: {
    name: "Íris Fontoura",
    short: "Íris",
    role: "Arquivista",
    bio: "Trinta e quatro anos no porão. Guarda cada ficha, cada cópia de carbono e o peso exato de cada silêncio.",
    voice: { id: FRANCISCA, pitch: "-5Hz", rate: "-6%" },
  },
  rangel: {
    name: "Augusto Rangel",
    short: "Rangel",
    role: "Comissário da 4ª",
    bio: "Comissário há quase trinta anos. Ri alto, aperta a mão firme, pula o terceiro degrau e se aposenta no sábado.",
    voice: { id: ANTONIO, pitch: "-5Hz", rate: "-2%" },
  },
  clara: {
    name: "Clara Salles",
    short: "Clara",
    role: "Repórter da Gazeta",
    bio: "Datilografa rápido, dorme pouco e não solta a câmera. A manchete fecha às quatro; a cidade, nunca.",
    voice: { id: FRANCISCA, pitch: "+5Hz", rate: "+7%" },
  },
  bruno: {
    name: "Bruno Marchetti",
    short: "Bruno",
    role: "Chefe de segurança",
    bio: "O Sombra. Já cumpriu pena. Mede cada palavra, cobra em dobro o que sofre e sempre paga o que deve.",
    voice: { id: ANTONIO, pitch: "-6Hz", rate: "-7%" },
  },
  vance: {
    name: "Arthur Vance",
    short: "Vance",
    role: "Curador da Lumière",
    bio: "Gravata-borboleta impecável, sobrenome importado e uma galeria de mármore que sangra dívida em silêncio.",
    voice: { id: DUARTE, pitch: "+2Hz", rate: "+2%" },
  },
  helena: {
    name: "Helena Vasconcelos",
    short: "Helena",
    role: "Restauradora",
    bio: "Restaura o que os ricos estragam, tinge a própria seda e assina cada obra — até as que não deveria.",
    voice: { id: FRANCISCA, pitch: "-2Hz", rate: "+1%" },
  },
  otavio: {
    name: "Otávio Mendes",
    short: "Otávio",
    role: "Colecionador",
    bio: "Apresenta quem vende a quem compra entre uma dose e uma paciência perdida. Nunca pergunta o que há na caixa.",
    voice: { id: ANTONIO, pitch: "+2Hz", rate: "-8%" },
  },
  vitor: {
    name: "Vitor Kael",
    short: "Vitor",
    role: "Relojoeiro",
    bio: "Mestre de relógios, fechaduras e segredos alheios. Sabe a hora exata em que uma corda está prestes a arrebentar.",
    voice: { id: ANTONIO, pitch: "+6Hz", rate: "+7%" },
  },
  silva: {
    name: "Tomás Silva",
    short: "Silva",
    role: "Detetive desaparecido",
    bio: "Sentava na sua cadeira antes de agosto. Deixou um caderno manchado de café e uma pergunta sem resposta.",
    voice: { id: ANTONIO, pitch: "-4Hz", rate: "-5%" },
  },
} as const satisfies Record<string, CastMember>;

export type CastId = keyof typeof CAST;

export const NARRATOR_VOICE = { id: ANTONIO, pitch: "-3Hz", rate: "-4%" };
