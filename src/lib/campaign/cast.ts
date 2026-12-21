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
    bio: "Chegou da capital com uma carta de transferência e acabou no porão da 4ª Delegacia, bem no meio de um caso que ninguém queria assumir.",
    voice: { id: FRANCISCA, pitch: "+0Hz", rate: "+2%" },
  },
  iris: {
    name: "Íris Fontoura",
    short: "Íris",
    role: "Arquivista",
    bio: "Trabalha no arquivo há trinta e quatro anos. Conhece cada gaveta do porão de cabeça e sabe bem o que o pessoal de cima prefere deixar quieto.",
    voice: { id: FRANCISCA, pitch: "-5Hz", rate: "-6%" },
  },
  rangel: {
    name: "Augusto Rangel",
    short: "Rangel",
    role: "Comissário da 4ª",
    bio: "Comissário da 4ª Delegacia há quase trinta anos. Fala alto, conhece meio mundo na prefeitura e está a poucos dias da aposentadoria.",
    voice: { id: ANTONIO, pitch: "-5Hz", rate: "-2%" },
  },
  clara: {
    name: "Clara Salles",
    short: "Clara",
    role: "Repórter da Gazeta",
    bio: "Repórter policial da Gazeta Cinzenta. Anda sempre com a câmera a tiracolo e costuma chegar nos lugares antes da própria polícia.",
    voice: { id: FRANCISCA, pitch: "+5Hz", rate: "+7%" },
  },
  bruno: {
    name: "Bruno Marchetti",
    short: "Bruno",
    role: "Chefe de segurança",
    bio: "Conhecido como o Sombra, já cumpriu pena e hoje chefia a segurança da Galeria Lumière. Não é de muita conversa, mas cumpre o que promete.",
    voice: { id: ANTONIO, pitch: "-6Hz", rate: "-7%" },
  },
  vance: {
    name: "Arthur Vance",
    short: "Vance",
    role: "Curador da Lumière",
    bio: "Diretor e curador da Galeria Lumière. Mantém a pose de quem circula na alta sociedade, enquanto tenta esconder que a galeria está afundada em dívidas.",
    voice: { id: DUARTE, pitch: "+2Hz", rate: "+2%" },
  },
  helena: {
    name: "Helena Vasconcelos",
    short: "Helena",
    role: "Restauradora",
    bio: "Restauradora de quadros e peças antigas. Trabalhou anos na Lumière até ser demitida de repente, sem muita explicação.",
    voice: { id: FRANCISCA, pitch: "-2Hz", rate: "+1%" },
  },
  otavio: {
    name: "Otávio Mendes",
    short: "Otávio",
    role: "Colecionador",
    bio: "Colecionador e intermediário de obras caras. Aproxima compradores e vendedores nas mesas do Clube Veludo, sempre cobrando comissão e sem fazer perguntas.",
    voice: { id: ANTONIO, pitch: "+2Hz", rate: "-8%" },
  },
  vitor: {
    name: "Vitor Kael",
    short: "Vitor",
    role: "Relojoeiro",
    bio: "Relojoeiro do Cais Velho e técnico responsável pelo alarme da Galeria Lumière. Entende tanto de fechaduras quanto de relógios.",
    voice: { id: ANTONIO, pitch: "+6Hz", rate: "+7%" },
  },
  silva: {
    name: "Tomás Silva",
    short: "Silva",
    role: "Detetive desaparecido",
    bio: "O detetive que trabalhava no porão antes de você. Sumiu em agosto sem dar notícia, deixando para trás só um caderno cheio de anotações.",
    voice: { id: ANTONIO, pitch: "-4Hz", rate: "-5%" },
  },
} as const satisfies Record<string, CastMember>;

export type CastId = keyof typeof CAST;

export const NARRATOR_VOICE = { id: ANTONIO, pitch: "-3Hz", rate: "-4%" };
