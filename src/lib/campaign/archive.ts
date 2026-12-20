import { TABLES, type TableMeta, type TableName } from "@/lib/sql/schema";

// The whole city archive. Noise is seeded, so every player gets the same rows and the story can quote them.

export type Cell = string | number | null;
export type Row = Cell[];

/** "Now" in each chapter: rows dated later do not exist yet. */
const NOW = [
  "1954-11-14 23:30",
  "1954-11-15 09:00",
  "1954-11-16 08:00",
  "1954-11-16 20:00",
  "1954-11-17 23:00",
  "1954-11-18 09:00",
  "1954-11-19 21:00",
  "1954-11-20 18:00",
];

const START = Date.UTC(1954, 2, 1);
const DAY = 86_400_000;
const LAST_DAY = 264; // 1954-11-20
const day = (n: number) => new Date(START + n * DAY).toISOString().slice(0, 10);
const dayIndex = (iso: string) => (Date.parse(iso) - START) / DAY;
const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// mulberry32
function seeded(seed: number) {
  let s = seed;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  return {
    int,
    chance: (p: number) => next() < p,
    pick: <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)],
    shuffle: <T>(list: readonly T[]): T[] => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = int(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

export const PERSON = {
  rangel: 1,
  iris: 2,
  silva: 3,
  clara: 4,
  bruno: 5,
  vance: 6,
  helena: 7,
  otavio: 8,
  vitor: 9,
} as const;

export const THEFT_DAY = "1954-11-14";
export const MURDER_DAY = "1954-11-18";
export const WORKSHOP = "4471";
export const BASEMENT = "0413";

const BAIRROS = ["Centro", "Cais Velho", "Vila Operária", "Morro do Farol", "Estação", "Baixada", "Alto da Sé"];
const FIRST = [
  "Alzira", "Amadeu", "Antenor", "Aparecida", "Benedito", "Carmem", "Cecília", "Dalva", "Domingos", "Edgar",
  "Elza", "Ernesto", "Eunice", "Floriano", "Geraldo", "Hilda", "Ivone", "Jacira", "Jorge", "Lázaro",
  "Lourdes", "Manoel", "Nair", "Nelson", "Odete", "Orlando", "Osvaldo", "Palmira", "Raimundo", "Rosa",
  "Sebastião", "Sílvio", "Teresa", "Valdemar", "Zilda", "Wilson",
];
const LAST = [
  "Amorim", "Barreto", "Cardoso", "Dantas", "Esteves", "Figueira", "Galvão", "Leal", "Machado", "Moura",
  "Neves", "Pacheco", "Queiroz", "Rezende", "Sampaio", "Tavares", "Teles", "Viana", "Xavier", "Zanetti",
];
const JOBS = [
  "Estivador", "Costureira", "Motorneiro", "Datilógrafa", "Garçom", "Telefonista", "Marceneiro", "Professora",
  "Taxista", "Enfermeira", "Padeiro", "Vendedora", "Barbeiro", "Pianista", "Contador", "Lavadeira",
  "Tipógrafo", "Pescador", "Florista", "Alfaiate",
];
const OFFICERS = [
  "Nestor Nunes", "Abílio Ramos", "Durval Lemos", "Hélio Prado", "Moacir Couto", "Rubens Barros", "Celso Aguiar",
];
const CLERKS = [
  "Adélia Pires", "Augusto Leme", "Berenice Dutra", "Cid Moreno", "Dirce Falcão", "Elias Brito", "Glória Pinho",
  "Heitor Salgado", "Inácio Bastos", "Judite Rocha", "Leonor Faria", "Mário Simões", "Norma Antunes", "Plínio Arruda",
];
const PLACES = [
  "Mercado Municipal", "Estação Central", "Hotel Meridiano", "Bar do Nonô", "Confeitaria Colombina",
  "Praça da Matriz", "Armazém 4", "Armazém 9", "Clube Veludo", "Teatro Municipal", "Banco do Cais",
  "Padaria Aurora", "Farmácia Santa Luzia", "Garagem Progresso", "Pensão Dona Zica", "Largo do Chafariz",
  "Fábrica de Tecidos União", "Hospital da Misericórdia", "Joalheria Rubi", "Sapataria Modelo", "Cine Eldorado",
];
const THINGS = [
  "uma bicicleta", "duas galinhas", "um rádio de válvulas", "uma caixa de uísque", "um casaco de pele",
  "uma máquina de costura", "três pneus", "uma mala de couro", "um violão", "o caixa do dia", "um chapéu importado",
];

type Reports = { row: Row; removed?: { by: string; after: number; at: string } }[];

function build() {
  const r = seeded(1954);

  // ── People ────────────────────────────────────────────────────────────────
  const pessoas: Row[] = [
    [PERSON.rangel, "Augusto Rangel", null, "Comissário de polícia", 56, "Centro", "limpa"],
    [PERSON.iris, "Íris Fontoura", null, "Arquivista", 61, "Estação", "limpa"],
    [PERSON.silva, "Tomás Silva", null, "Detetive", 47, "Morro do Farol", "limpa"],
    [PERSON.clara, "Clara Salles", null, "Repórter", 29, "Centro", "limpa"],
    [PERSON.bruno, "Bruno Marchetti", "Sombra", "Chefe de segurança", 41, "Cais Velho", "suja"],
    [PERSON.vance, "Arthur Vance", null, "Curador", 52, "Alto da Sé", "limpa"],
    [PERSON.helena, "Helena Vasconcelos", null, "Restauradora", 34, "Morro do Farol", "limpa"],
    [PERSON.otavio, "Otávio Mendes", "Doutor", "Colecionador", 63, "Alto da Sé", "limpa"],
    [PERSON.vitor, "Vitor Kael", "Relojoeiro", "Relojoeiro", 38, "Cais Velho", "suja"],
  ];
  const officerIds = OFFICERS.map((nome) => {
    pessoas.push([pessoas.length + 1, nome, null, "Policial", r.int(26, 58), r.pick(BAIRROS), "limpa"]);
    return pessoas.length;
  });
  for (const nome of CLERKS) {
    pessoas.push([pessoas.length + 1, nome, null, "Funcionário da Prefeitura", r.int(24, 60), r.pick(BAIRROS), "limpa"]);
  }
  const NICKNAMES = ["Canário", "Magrela", "Professor", "Sapinho", "Beija-Flor", "Trovão", "Gringo", "Sereno"];
  const fullNames = r.shuffle(FIRST.flatMap((f) => LAST.map((l) => `${f} ${l}`))).slice(0, 140);
  for (const nome of fullNames) {
    pessoas.push([
      pessoas.length + 1,
      nome,
      r.chance(0.12) ? r.pick(NICKNAMES) : null,
      r.pick(JOBS),
      r.int(19, 74),
      r.pick(BAIRROS),
      r.chance(0.18) ? "suja" : "limpa",
    ]);
  }
  const firstCitizen = pessoas.length - fullNames.length + 1;
  const citizen = () => r.int(firstCitizen, pessoas.length);

  // ── Reports, carbon copies and removals ───────────────────────────────────
  const summary = (): [string, string] =>
    r.pick<() => [string, string]>([
      () => ["Furto", `Levaram ${r.pick(THINGS)} enquanto o dono almoçava.`],
      () => ["Furto", `Sumiu ${r.pick(THINGS)} durante a madrugada.`],
      () => ["Briga", `Discussão por causa de ${r.pick(["jogo de cartas", "futebol", "conta do bar", "política", "ciúme"])}. A ronda separou.`],
      () => ["Golpe", `Vendedor ofereceu ${r.pick(THINGS)} e sumiu com o sinal.`],
      () => ["Acidente", `Bonde da linha ${r.int(2, 14)} bateu numa carroça. Ninguém ferido.`],
      () => ["Ameaça", "Bilhete anônimo deixado embaixo da porta."],
      () => ["Vandalismo", `Vidraça quebrada. O autor deixou ${r.pick(["uma luva", "um boné", "um bilhete", "pegadas de lama"])}.`],
      () => ["Contrabando", `Caixas de ${r.pick(["cigarro", "perfume", "uísque", "meias de náilon"])} sem nota fiscal.`],
    ])();

  const special: Reports = [
    { row: [0, "1954-03-01", "08:10", "Centro", "Cine Eldorado", "Furto", "Levaram o projetor na véspera da estreia."] },
    { row: [0, "1954-05-22", "07:30", "Centro", "Galeria Lumière", "Vandalismo", "Vidraça quebrada por uma pedra embrulhada em bilhete sem assinatura."] },
    { row: [0, "1954-08-09", "23:15", "Estação", "Hotel Meridiano", "Golpe", "Hóspede saiu sem pagar onze diárias."] },
    { row: [0, "1954-09-03", "02:40", "Centro", "Galeria Lumière", "Alarme falso", "Alarme do cofre disparou sozinho. Técnico chamado: V. Kael."] },
    { row: [0, THEFT_DAY, "23:02", "Centro", "Galeria Lumière", "Roubo", "Diamante Escarlate levado do cofre durante apagão de 12 minutos, das 22:38 às 22:50. Sem arrombamento."] },
    { row: [0, MURDER_DAY, "03:05", "Cais Velho", "Beco da Oficina", "Homicídio", "Vitor Kael, relojoeiro, encontrado morto. Relógio de pulso parado às 02:17."] },
    ...(
      [
        ["1954-06-12", "05:20", "Doca 3", "Contrabando", "Caixas da Companhia Nassau desembarcadas sem nota na Doca 3.", 2, "23:40"],
        ["1954-07-03", "19:45", "Armazém 9", "Denúncia", "Denúncia: a Companhia Nassau paga a ronda do cais para olhar o mar.", 1, "22:55"],
        ["1954-07-29", "21:10", "Bar do Nonô", "Denúncia", "Estivador afirma que o Barão do Cais tem gente dentro da delegacia.", 1, "23:35"],
        ["1954-08-17", "09:00", "4ª Delegacia", "Desaparecimento", "Desaparecimento de Tomás Silva, detetive da S.Q.L. Última anotação: Nassau.", 3, "23:10"],
        ["1954-09-14", "04:35", "Doca 3", "Contrabando", "Carro preto da frota visto na Doca 3 descarregando volumes da Nassau.", 1, "23:20"],
        ["1954-10-08", "16:30", "4ª Delegacia", "Ameaça", "Testemunha contra a Nassau retirou a queixa e mudou de cidade.", 2, "22:10"],
        ["1954-11-18", "17:40", "4ª Delegacia", "Viatura", "Folha de saída do carro CC-0404, madrugada do dia 18. Destino anotado: Nassau.", 0, "23:50"],
      ] as const
    ).map(([data, hora, local, tipo, resumo, after, at]) => ({
      row: [0, data, hora, "Cais Velho", local, tipo, resumo] as Row,
      removed: { by: "Íris Fontoura", after, at },
    })),
  ];
  const reports: Reports = [...special];
  // Nothing on the last day: carbon copies carry no hour, so an evening report would look erased.
  for (let d = 0; d < LAST_DAY; d++) {
    const count = d === 0 ? 0 : r.chance(0.14) ? 2 : r.chance(0.12) ? 0 : 1;
    for (let i = 0; i < count; i++) {
      const [tipo, resumo] = summary();
      reports.push({ row: [0, day(d), clock(r.int(420, 1320)), r.pick(BAIRROS), r.pick(PLACES), tipo, resumo] });
    }
  }
  // Honest removals: typing duplicates, taken out in daylight by the desk officers.
  for (const d of [23, 61, 97, 131, 178, 214]) {
    reports.push({
      row: [0, day(d), "23:59", "Centro", "4ª Delegacia", "Duplicata", "Ficha datilografada duas vezes por engano."],
      removed: { by: r.pick(["Nestor Nunes", "Durval Lemos"]), after: 1, at: clock(r.int(540, 1020)) },
    });
  }
  reports.sort((a, b) => `${a.row[1]} ${a.row[2]}`.localeCompare(`${b.row[1]} ${b.row[2]}`));
  reports.forEach((rep, i) => (rep.row[0] = 1001 + i));

  const ocorrencias = reports.filter((x) => !x.removed).map((x) => x.row);
  const copias_carbono: Row[] = reports.map(({ row }) => [row[0], row[1], row[6]]);
  const remocoes: Row[] = reports
    .flatMap(({ row, removed }) =>
      removed ? [[0, row[0], day(dayIndex(String(row[1])) + removed.after), removed.at, removed.by] as Row] : []
    )
    .sort((a, b) => String(a[2]).localeCompare(String(b[2])))
    .map((row, i) => [i + 1, ...row.slice(1)]);
  const codeOf = (needle: string) =>
    Number(reports.find(({ row }) => String(row[6]).includes(needle))?.row[0]);
  const code = {
    theft: codeOf("Diamante Escarlate"),
    silva: codeOf("Tomás Silva"),
    murder: codeOf("encontrado morto"),
    hotel: codeOf("onze diárias"),
  };

  // ── Statements ────────────────────────────────────────────────────────────
  const statements: Row[] = [
    [0, code.hotel, citizen(), "1954-08-10", "O hóspede do 302 desceu pela escada de serviço com as malas na mão."],
    [0, code.theft, PERSON.vance, THEFT_DAY, "Eu discursava no Salão Principal quando as luzes se apagaram."],
    [0, code.theft, PERSON.bruno, THEFT_DAY, "Passei o apagão na Sala de Monitoramento, religando o gerador."],
    [0, code.theft, PERSON.clara, THEFT_DAY, "Vi um vulto de vermelho na escada de serviço, pouco antes de a luz voltar."],
    [0, code.theft, PERSON.otavio, THEFT_DAY, "Brindava com o prefeito. Não saí do salão."],
    [0, code.theft, citizen(), THEFT_DAY, "A orquestra parou e alguém pisou no meu pé. Não vi mais nada."],
    [0, code.theft, citizen(), THEFT_DAY, "Quando a luz voltou, o champanhe tinha acabado. Isso sim é crime."],
    [0, code.theft, PERSON.helena, "1954-11-15", "Passei a noite no Teatro Municipal. Primeira fila, três atos."],
    [0, code.theft, PERSON.vance, "1954-11-16", "Foi o relojoeiro quem copiou o crachá. Ele disse que vai contar tudo ao porão."],
  ];
  const SAID = [
    "Ouvi um barulho, achei que fosse gato.",
    "Não vi o rosto. Vi o chapéu.",
    "Estava fechando a loja quando ele passou correndo.",
    "Quem me contou foi minha cunhada, que não mente aos domingos.",
    "Ele saiu pela porta dos fundos assobiando.",
    "Estava chovendo. Ninguém olha para os lados na chuva.",
    "Só dei falta no dia seguinte.",
    "Paguei o sinal e nunca mais vi o homem.",
    "A escada rolante parou e foi aquela confusão.",
    "Conheço de vista, do bonde das seis.",
  ];
  const noisy = ocorrencias.filter((o) => o[0] !== code.theft && o[0] !== code.murder && o[0] !== code.hotel);
  for (let i = 0; i < 54; i++) {
    const o = r.pick(noisy);
    statements.push([0, o[0], citizen(), o[1], r.pick(SAID)]);
  }
  const depoimentos = statements
    .sort((a, b) => String(a[3]).localeCompare(String(b[3])))
    .map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Gallery badges and door tape ──────────────────────────────────────────
  const staff = r.shuffle(fullNames).slice(0, 40);
  const ROLES = ["Guarda", "Recepcionista", "Guia", "Faxina", "Eletricista", "Garçom", "Montador", "Bilheteria"];
  const crachas: Row[] = [
    [101, "Arthur Vance", "Diretor e curador", "1948-02-10", null, null],
    [152, "Helena Vasconcelos", "Restauradora", "1948-06-01", "1954-08-06", null],
    [153, staff[0], "Restauradora", "1951-03-12", null, null],
    [154, staff[1], "Assistente de restauro", "1950-09-04", "1953-12-18", "1953-12-18"],
    [155, staff[2], "Restaurador", "1949-01-17", "1952-05-30", "1952-06-02"],
    [233, "Vitor Kael", "Técnico do alarme", "1952-11-03", null, null],
    [417, "Bruno Marchetti", "Chefe de segurança", "1953-01-20", null, null],
    [418, staff[3], "Guarda", "1953-02-02", null, null],
  ];
  staff.slice(4).forEach((nome, i) => {
    const left = r.chance(0.3) ? day(r.int(10, 200)) : null;
    // One more badge that was never returned, outside restoration.
    crachas.push([160 + i * 7, nome, r.pick(ROLES), `195${r.int(0, 3)}-0${r.int(1, 9)}-1${r.int(0, 9)}`, left, left && i !== 5 ? left : null]);
  });
  if (!crachas.some((c) => c[4] && !c[5] && c[0] !== 152)) crachas[13][4] = day(120);
  crachas.sort((a, b) => Number(a[0]) - Number(b[0]));

  const SECTORS = ["Hall de Entrada", "Salão Principal", "Oficina de Restauro", "Escritório", "Depósito", "Escada de Serviço"];
  const tape: Row[] = [
    [0, 418, "Sala do Cofre", "1954-11-12", "22:41", "22:47"],
    [0, 417, "Sala do Cofre", "1954-11-13", "22:39", "22:44"],
    [0, 417, "Hall de Entrada", THEFT_DAY, "17:40", "17:58"],
    [0, 417, "Sala do Cofre", THEFT_DAY, "18:00", "18:06"],
    [0, 101, "Sala do Cofre", THEFT_DAY, "18:20", "18:35"],
    [0, 417, "Salão Principal", THEFT_DAY, "18:10", "18:50"],
    [0, 417, "Depósito", THEFT_DAY, "18:55", "19:20"],
    [0, 417, "Escada de Serviço", THEFT_DAY, "19:24", "19:31"],
    [0, 417, "Hall de Entrada", THEFT_DAY, "19:35", "20:40"],
    [0, 417, "Salão Principal", THEFT_DAY, "20:44", "22:02"],
    [0, 417, "Sala de Monitoramento", THEFT_DAY, "22:05", "23:55"],
    [0, 233, "Sala do Cofre", THEFT_DAY, "21:52", "22:09"],
    [0, 417, "Sala do Cofre", THEFT_DAY, "22:42", "22:49"],
    [0, 101, "Salão Principal", THEFT_DAY, "20:10", "23:40"],
  ];
  const active = crachas.filter((c) => !c[4] && ![101, 233, 417].includes(Number(c[0]))).map((c) => c[0]);
  for (let d = dayIndex("1954-11-08"); d <= dayIndex(THEFT_DAY); d++) {
    for (let i = 0; i < 52; i++) {
      const from = r.int(480, 1370);
      tape.push([0, r.pick(active), r.pick(SECTORS), day(d), clock(from), clock(from + r.int(3, 60))]);
    }
    if (day(d) !== THEFT_DAY) {
      for (const hour of [540, 840, 1080]) tape.push([0, r.pick([417, 418]), "Sala do Cofre", day(d), clock(hour + r.int(0, 40)), clock(hour + r.int(45, 55))]);
    }
  }
  const acessos = tape
    .sort((a, b) => `${a[2]}${a[3]}${a[4]}`.localeCompare(`${b[2]}${b[3]}${b[4]}`))
    .map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Guest list ────────────────────────────────────────────────────────────
  const guests = r.shuffle(fullNames).slice(0, 108);
  guests.splice(11, 1, "Otávio Mendes");
  guests.splice(76, 1, "Viúva Valmont");
  guests.splice(90, 1, "Clara Salles");
  const convidados: Row[] = guests.map((nome, i) => {
    const mesa = r.int(1, 18);
    if (nome === "Viúva Valmont") return [i + 1, nome, 9, "21:34", null];
    const absent = !["Otávio Mendes", "Clara Salles"].includes(nome) && r.chance(0.15);
    return absent ? [i + 1, nome, mesa, null, null] : [i + 1, nome, mesa, clock(r.int(1200, 1330)), clock(r.int(1375, 1480))];
  });

  // ── Forensics ─────────────────────────────────────────────────────────────
  const t = code.theft;
  const provas: Row[] = (
    [
      [t, "Sala do Cofre", "Pó de grafite", "Lubrificante de fechadura, aplicado há poucas horas."],
      [t, "Sala do Cofre", "Fio de seda vermelha", "Preso na dobradiça. Tingido à mão com carmim de restauro."],
      [t, "Sala do Cofre", "Marca de luva", "Luva fina, mão pequena."],
      [t, "Sala do Cofre", "Parafuso de latão", "Rosca de relojoaria."],
      [t, "Escada de Serviço", "Fio de seda vermelha", "No corrimão, altura da cintura. Mesmo corante do cofre."],
      [t, "Escada de Serviço", "Bituca de cigarro", "Marca nacional, sem batom."],
      [t, "Escada de Serviço", "Pegada molhada", "Salto baixo, número 36."],
      [t, "Salão Principal", "Bituca de cigarro", "Marca importada."],
      [t, "Salão Principal", "Taça de cristal", "Quebrada durante o apagão."],
      [t, "Hall de Entrada", "Guarda-chuva", "Sem identificação."],
      [t, "Sala de Monitoramento", "Xícara de café", "Ainda morna quando a perícia chegou."],
    ] as const
  ).map(([o, local, item, descricao]) => [0, o, local, item, descricao, THEFT_DAY]);
  for (let i = 0; i < 46; i++) {
    const o = r.pick(noisy);
    provas.push([0, o[0], o[4], r.pick(["Bituca de cigarro", "Pegada de lama", "Luva", "Botão de casaco", "Chave", "Garrafa vazia", "Bilhete"]), "Recolhida pela ronda.", o[1]]);
  }
  provas.sort((a, b) => String(a[5]).localeCompare(String(b[5])));
  provas.forEach((p, i) => (p[0] = i + 1));

  // ── Bank ledger ───────────────────────────────────────────────────────────
  const FIRMS = ["Estaleiro Santa Rita", "Fábrica de Tecidos União", "Mercado Municipal", "Hotel Meridiano", "Teatro Municipal", "Companhia de Bondes", "Garagem Progresso", "Joalheria Rubi", "Seguradora Atlântico"];
  const ledger: Row[] = [];
  for (let i = 0; i < 520; i++) {
    const origem = r.chance(0.6) ? r.pick(FIRMS) : r.pick(fullNames);
    const destino = r.chance(0.65) ? r.pick(fullNames) : r.pick(FIRMS);
    if (origem === destino) continue;
    ledger.push([0, day(r.int(0, LAST_DAY)), origem, destino, r.int(8, 900) * 10, r.pick(["Salário", "Aluguel", "Material", "Frete", "Serviço", "Acerto de contas"])]);
  }
  for (let m = 3; m <= 8; m++) {
    ledger.push([0, `1954-0${m}-05`, "Galeria Lumière", "Helena Vasconcelos", 5200, "Salário"]);
    ledger.push([0, `1954-0${m}-05`, "Galeria Lumière", "Bruno Marchetti", 4100, "Salário"]);
  }
  const NASSAU: [string, number[], string][] = [
    ["Arthur Vance", [180_000, 160_000, 140_000], "Aquisição"],
    ["Estaleiro Santa Rita", [190_000, 9_200, 8_400, 11_300, 9_100, 8_000], "Reparo de casco"],
    ["Conta 1138", [12_400, 13_200, 14_100, 12_900, 13_800, 13_600, 12_700, 14_300, 13_100, 13_900, 12_800, 13_500, 14_200, 12_900], "Depósito"],
    ["Otávio Mendes", [50_000, 40_000], "Comissão"],
    ["Helena Vasconcelos", [12_000, 9_500, 18_000, 14_500, 11_000], "Serviços de restauro"],
    ["Armazém 9", [7_100, 7_900, 8_300, 7_400, 7_700, 7_200, 7_800, 7_800], "Estiva"],
    ["Despachante Lobo", [6_000, 5_800, 6_300, 6_100, 5_900, 6_200, 6_000, 5_900, 6_100], "Papelada"],
    ["Garagem Progresso", [6_300, 6_100, 6_400, 6_200, 6_500], "Manutenção"],
    ["Vitor Kael", [8_000, 9_000, 6_000, 5_000], "Serviços técnicos"],
  ];
  for (const [destino, values, descricao] of NASSAU) {
    // Vance was paid for the diamond in June; everything else is spread until the day after the theft.
    const [from, to] = destino === "Arthur Vance" ? [96, 118] : destino === "Otávio Mendes" ? [100, 120] : [70, 258];
    values.forEach((valor, i) => {
      const d = Math.round(from + ((to - from) * i) / Math.max(1, values.length - 1));
      ledger.push([0, day(d), "Companhia Nassau", destino, valor, descricao]);
    });
  }
  const transacoes = ledger
    .sort((a, b) => String(a[1]).localeCompare(String(b[1])))
    .map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Helena's order book ───────────────────────────────────────────────────
  const PIECES = ["Limpeza de retrato a óleo", "Moldura dourada", "Retoque de paisagem", "Verniz de natureza-morta", "Reparo de leque", "Restauro de santo barroco", "Cópia de gravura"];
  const orders: Row[] = [
    [0, PERSON.vitor, "1954-07-08", "Réplica em vidro de chumbo, lapidação escarlate", 1800],
    [0, citizen(), "1954-04-19", "Réplica de ânfora grega", 900],
    [0, citizen(), "1954-06-02", "Réplica de medalhão em vidro", 450],
    [0, PERSON.otavio, "1954-09-27", "Réplica de camafeu", 700],
  ];
  for (let i = 0; i < 58; i++) orders.push([0, citizen(), day(r.int(0, 250)), r.pick(PIECES), r.int(8, 90) * 10]);
  const encomendas = orders
    .sort((a, b) => String(a[2]).localeCompare(String(b[2])))
    .map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Telephones ────────────────────────────────────────────────────────────
  const NASSAU_LINE = "7706";
  const VANCE_LINE = "2210";
  const BOOTH = "0090";
  const DESK = "0400";
  const telefones: Row[] = [
    [BOOTH, "Cabine pública 12", "Beco da Oficina, esquina"],
    ["0091", "Cabine pública 13", "Praça da Matriz"],
    [DESK, "4ª Delegacia", "Rua da Quarta, 1, plantão"],
    [BASEMENT, "S.Q.L.", "Rua da Quarta, 1, porão"],
    ["2200", "Galeria Lumière", "Avenida Lumière, recepção"],
    [VANCE_LINE, "Arthur Vance", "Avenida Lumière, escritório"],
    ["3150", "Gazeta Cinzenta", "Rua do Prelo, 8"],
    [WORKSHOP, "Vitor Kael", "Beco da Oficina, 7"],
    ["5512", "Helena Vasconcelos", "Ladeira do Farol, ateliê"],
    ["6001", "Otávio Mendes", "Alto da Sé, 3"],
    [NASSAU_LINE, "Companhia Nassau", "Rua do Farol, 40"],
  ];
  const STREETS = ["Rua das Flores", "Rua do Porto", "Ladeira da Sé", "Avenida Central", "Travessa do Sal", "Rua da Estação"];
  r.shuffle(fullNames).slice(0, 80).forEach((nome, i) => {
    telefones.push([String(1300 + i * 97).padStart(4, "0"), nome, `${r.pick(STREETS)}, ${r.int(2, 480)}`]);
  });
  const lines = telefones.slice(11).map((f) => String(f[0]));
  const calls: Row[] = [];
  for (let i = 0; i < 820; i++) {
    const from = r.pick(lines);
    const to = r.pick(lines);
    if (from !== to) calls.push([0, day(r.int(dayIndex("1954-11-08"), LAST_DAY)), clock(r.int(390, 1320)), from, to, r.int(0, 14)]);
  }
  for (let d = 0; d < 14; d++) calls.push([0, day(dayIndex("1954-11-08") + Math.floor(d / 2)), clock(d % 2 ? r.int(1080, 1200) : r.int(540, 700)), VANCE_LINE, WORKSHOP, r.int(1, 6)]);
  for (const d of ["1954-11-15", "1954-11-15", "1954-11-16"]) calls.push([0, d, clock(r.int(600, 1100)), VANCE_LINE, WORKSHOP, 0]);
  for (const d of ["1954-11-09", "1954-11-10", "1954-11-11", "1954-11-12", "1954-11-13"]) calls.push([0, d, clock(r.int(560, 1000)), "2200", WORKSHOP, r.int(1, 4)]);
  for (let i = 0; i < 12; i++) calls.push([0, day(r.int(dayIndex("1954-11-08"), dayIndex("1954-11-17"))), clock(r.int(560, 1140)), r.pick(lines), WORKSHOP, r.int(1, 9)]);
  calls.push(
    [0, THEFT_DAY, "22:53", VANCE_LINE, NASSAU_LINE, 4],
    [0, THEFT_DAY, "23:02", VANCE_LINE, DESK, 6],
    [0, "1954-11-17", "22:47", BOOTH, WORKSHOP, 2],
    [0, MURDER_DAY, "02:22", WORKSHOP, BASEMENT, 0],
    [0, MURDER_DAY, "02:44", NASSAU_LINE, DESK, 3]
  );
  const byTime = (a: Row, b: Row) => `${a[1]} ${a[2]}`.localeCompare(`${b[1]} ${b[2]}`);
  const telefonemas = calls.sort(byTime).map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Cars and the toll bridge ──────────────────────────────────────────────
  const MODELS = ["Itamaraty 52", "Aero Rei 50", "Bandeirante 49", "Cometa 53", "Vitória 47", "Guarani 51"];
  const COLORS = ["Preto", "Preto", "Cinza", "Verde", "Bege", "Azul", "Vinho"];
  const veiculos: Row[] = [
    ["CC-0401", "Bandeirante 49", "Cinza", "4ª Delegacia"],
    ["CC-0402", "Bandeirante 49", "Cinza", "4ª Delegacia"],
    ["CC-0404", "Itamaraty 52", "Preto", "4ª Delegacia"],
    ["CC-1010", "Aero Rei 50", "Vinho", "Arthur Vance"],
    ["CC-2323", "Itamaraty 52", "Preto", "Otávio Mendes"],
  ];
  r.shuffle(fullNames).slice(0, 110).forEach((nome, i) => veiculos.push([`CC-${3000 + i * 53}`, r.pick(MODELS), r.pick(COLORS), nome]));
  const colorOf = new Map(veiculos.map((v) => [v[0], v[2]]));
  const plates = veiculos.slice(5).map((v) => v[0]);
  const light = plates.filter((p) => colorOf.get(p) !== "Preto");
  const black = plates.filter((p) => colorOf.get(p) === "Preto");
  const crossings: Row[] = [];
  for (let i = 0; i < 560; i++) crossings.push([0, day(r.int(dayIndex("1954-11-08"), LAST_DAY)), clock(r.int(330, 1430)), r.pick(plates), r.pick(["Centro", "Cais"])]);
  crossings.push(
    [0, MURDER_DAY, "01:12", black[0], "Centro"],
    [0, MURDER_DAY, "01:39", "CC-0404", "Cais"],
    [0, MURDER_DAY, "02:05", light[0], "Centro"],
    [0, MURDER_DAY, "02:19", light[1], "Cais"],
    [0, MURDER_DAY, "02:26", light[2], "Centro"],
    [0, MURDER_DAY, "02:31", "CC-0404", "Centro"],
    [0, MURDER_DAY, "02:48", light[3], "Centro"],
    [0, MURDER_DAY, "03:14", black[1], "Cais"]
  );
  const pedagio = crossings.sort(byTime).map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Harbor ────────────────────────────────────────────────────────────────
  const navios: Row[] = [
    [1, "Estrela do Sul", "Brasil", 1, "1954-11-22 08:00"],
    [2, "Baron Haynes", "Inglaterra", 1, "1954-11-23 14:00"],
    [3, "Santa Aurélia", "Panamá", 3, "1954-11-20 23:30"],
    [4, "Nordwind", "Noruega", 2, "1954-11-21 06:00"],
    [5, "Ilha Formosa", "Portugal", 3, "1954-11-25 10:00"],
    [6, "Corsário", "Itália", 4, "1954-11-24 19:30"],
    [7, "Rio Negro", "Brasil", 5, "1954-11-26 07:00"],
  ];
  const shipsAt = (doca: number) => navios.filter((n) => n[3] === doca).map((n) => Number(n[0]));
  const GOODS = ["Café em grão", "Cacau", "Tecido de algodão", "Peças de trator", "Azulejos", "Vinho do Porto", "Fumo em corda", "Couro curtido", "Papel de imprensa", "Máquinas de costura"];
  const freight: Row[] = [];
  for (let doca = 1; doca <= 5; doca++) {
    for (let volume = 201; volume <= 244; volume++) {
      if (doca === 3 && (volume === 212 || volume === 217)) continue;
      freight.push([0, doca, volume, r.pick(GOODS), r.pick(FIRMS), r.pick(["Lisboa", "Gênova", "Hamburgo", "Nova York", "Buenos Aires"]), r.pick(shipsAt(doca)), day(r.int(230, 258))]);
    }
  }
  // Volumes waiting to be picked up in town never board a ship.
  for (const [doca, volume, conteudo, remetente] of [
    [1, 245, "Baú de roupas", fullNames[3]],
    [2, 246, "Imagem de santo", fullNames[8]],
    [4, 245, "Gaiola de canário", fullNames[21]],
    [5, 247, "Caixa de livros", fullNames[34]],
  ] as const) {
    freight.push([0, doca, volume, conteudo, remetente, "Retirada no balcão", null, day(r.int(240, 258))]);
  }
  freight.push(
    [0, 3, 212, "Estojo de violoncelo", "Companhia Nassau", "Nassau, Bahamas", 3, "1954-11-17"],
    [0, 1, 248, "Lustres", "Companhia Nassau", "Londres", 2, "1954-11-10"],
    [0, 3, 217, "Relógio de pêndulo", "Vitor Kael", "S.Q.L., 4ª Delegacia, porão", null, "1954-11-19"]
  );
  const cargas = freight
    .sort((a, b) => Number(a[1]) - Number(b[1]) || Number(a[2]) - Number(b[2]))
    .map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Duty roster ───────────────────────────────────────────────────────────
  const erasedNights = remocoes.filter((x) => x[4] === "Íris Fontoura").map((x) => String(x[2]));
  const roster: Row[] = [];
  for (let d = 0; d <= LAST_DAY; d++) {
    const night = erasedNights.indexOf(day(d));
    // Each other officer is off on at least one of the erased nights: only Rangel worked them all.
    const available = r.shuffle(officerIds.filter((_, i) => i !== night));
    const chief = night >= 0 || r.chance(0.4);
    const nightCrew = chief ? [PERSON.rangel, ...available.slice(0, 2)] : available.slice(0, 3);
    for (const id of nightCrew) roster.push([0, day(d), "noite", id]);
    for (const id of available.slice(3, 6)) roster.push([0, day(d), "dia", id]);
  }
  const plantoes = roster.map((row, i) => [i + 1, ...row.slice(1)]);

  // ── Statements of every city employee ─────────────────────────────────────
  const paydays = Array.from({ length: 9 }, (_, m) => `1954-${String(m + 3).padStart(2, "0")}-05`);
  const balance: Row[] = [];
  for (const nome of [...OFFICERS, ...CLERKS, "Íris Fontoura"]) {
    const salary = r.int(21, 34) * 100;
    for (const payday of paydays) {
      balance.push([0, nome, payday, "entrada", salary, "Salário da Prefeitura"]);
      const spent = Math.round((salary * r.int(62, 94)) / 100);
      const rent = Math.round(spent * 0.45);
      balance.push([0, nome, payday, "saida", rent, "Aluguel"]);
      balance.push([0, nome, day(dayIndex(payday) + r.int(1, 14)), "saida", spent - rent, r.pick(["Armazém", "Farmácia", "Escola das crianças", "Prestação do rádio"])]);
    }
  }
  const secretAccount = NASSAU.find(([destino]) => destino === "Conta 1138")![1].reduce((a, b) => a + b, 0);
  const luxury: Row[] = paydays.flatMap((payday, i): Row[] => [
    [0, "Augusto Rangel", payday, "entrada", 4800, "Salário da Prefeitura"],
    [0, "Augusto Rangel", payday, "saida", 6500, "Aluguel, Rua do Farol, 40"],
    [0, "Augusto Rangel", day(dayIndex(payday) + 6), "saida", 8200, `Lancha Netuno, parcela ${i + 1}`],
    [0, "Augusto Rangel", day(dayIndex(payday) + 9), "saida", 2400, "Vinhos importados"],
  ]);
  // The last bill closes the sum: he overspent exactly what Nassau paid into account 1138.
  const spentSoFar = luxury.reduce((sum, x) => sum + (x[3] === "saida" ? Number(x[4]) : -Number(x[4])), 0);
  luxury.push([0, "Augusto Rangel", "1954-11-13", "saida", secretAccount - spentSoFar, "Joalheria Rubi, colar de esmeraldas"]);
  const extratos = [...balance, ...luxury]
    .sort((a, b) => String(a[2]).localeCompare(String(b[2])) || String(a[1]).localeCompare(String(b[1])))
    .map((row, i) => [i + 1, ...row.slice(1)]);

  const tables: Record<TableName, Row[]> = {
    ocorrencias, pessoas, depoimentos, crachas, acessos, convidados, provas, transacoes, encomendas, telefones,
    telefonemas, veiculos, pedagio, navios, cargas, copias_carbono, remocoes, plantoes, extratos,
  };
  return { tables, code, secretAccount };
}

const archive = build();

export const CODE = archive.code;
export const SECRET_ACCOUNT = archive.secretAccount;

/** Rows of a drawer as they stand in a given chapter. */
export function rowsOf(table: TableMeta, chapter: number): Row[] {
  const rows = archive.tables[table.name as TableName];
  if (!table.dated) return rows;
  const now = NOW[chapter - 1];
  const date = table.columns.findIndex((c) => c.name === table.dated);
  const time = table.columns.findIndex((c) => c.name === "hora");
  return rows.filter((row) => {
    const when = time >= 0 ? `${row[date]} ${row[time]}` : String(row[date]);
    return when <= (time >= 0 ? now : now.slice(0, 10));
  });
}

export { TABLES };
