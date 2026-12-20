export interface ColumnMeta {
  name: string;
  type: "INTEGER" | "TEXT";
  description: string;
  fk?: string;
}

export interface TableMeta {
  name: string;
  description: string;
  /** Chapter in which the drawer is delivered to the basement. */
  chapter: number;
  /** Column used to hide rows that have not happened yet in the story. */
  dated?: string;
  columns: ColumnMeta[];
}

const int = (name: string, description: string, fk?: string): ColumnMeta => ({
  name,
  type: "INTEGER",
  description,
  fk,
});
const text = (name: string, description: string, fk?: string): ColumnMeta => ({
  name,
  type: "TEXT",
  description,
  fk,
});

export const TABLES = [
  {
    name: "ocorrencias",
    description: "Boletins registrados na 4ª Delegacia.",
    chapter: 1,
    dated: "data",
    columns: [
      int("codigo", "Número da ficha, em sequência"),
      text("data", "AAAA-MM-DD"),
      text("hora", "HH:MM"),
      text("bairro", "Bairro da cidade"),
      text("local", "Onde aconteceu"),
      text("tipo", "Furto, Roubo, Briga..."),
      text("resumo", "O que a ronda anotou"),
    ],
  },
  {
    name: "pessoas",
    description: "Cadastro de moradores e envolvidos.",
    chapter: 1,
    columns: [
      int("id", "Número da pessoa"),
      text("nome", "Nome completo"),
      text("apelido", "Pode estar em branco"),
      text("profissao", "Ocupação"),
      int("idade", "Em anos"),
      text("bairro", "Onde mora"),
      text("ficha", "limpa ou suja"),
    ],
  },
  {
    name: "depoimentos",
    description: "O que as testemunhas disseram.",
    chapter: 1,
    dated: "data",
    columns: [
      int("id", "Número do depoimento"),
      int("ocorrencia", "Código da ficha", "ocorrencias.codigo"),
      int("pessoa_id", "Quem falou", "pessoas.id"),
      text("data", "AAAA-MM-DD"),
      text("texto", "Transcrição"),
    ],
  },
  {
    name: "crachas",
    description: "Crachás emitidos pela Galeria Lumière.",
    chapter: 2,
    columns: [
      int("numero", "Número do crachá"),
      text("nome", "Nome impresso"),
      text("funcao", "Função na galeria"),
      text("emitido_em", "AAAA-MM-DD"),
      text("saiu_em", "Data de desligamento, em branco se ainda trabalha lá"),
      text("devolvido_em", "Em branco se não devolveu"),
    ],
  },
  {
    name: "acessos",
    description: "Fita das portas da galeria, porta por porta.",
    chapter: 2,
    columns: [
      int("id", "Linha da fita"),
      int("cracha", "Crachá que abriu", "crachas.numero"),
      text("setor", "Sala ou corredor"),
      text("data", "AAAA-MM-DD"),
      text("entrada", "HH:MM"),
      text("saida", "HH:MM"),
    ],
  },
  {
    name: "convidados",
    description: "Lista da portaria na noite da inauguração.",
    chapter: 3,
    columns: [
      int("convite", "Número do convite"),
      text("nome", "Nome no convite"),
      int("mesa", "Mesa reservada"),
      text("chegada", "HH:MM, em branco se não veio"),
      text("saida", "HH:MM, em branco se não saiu"),
    ],
  },
  {
    name: "provas",
    description: "O que a perícia recolheu.",
    chapter: 3,
    dated: "recolhida_em",
    columns: [
      int("id", "Número da prova"),
      int("ocorrencia", "Código da ficha", "ocorrencias.codigo"),
      text("local", "Onde foi recolhida"),
      text("item", "O que é"),
      text("descricao", "Detalhes do laudo"),
      text("recolhida_em", "AAAA-MM-DD"),
    ],
  },
  {
    name: "transacoes",
    description: "Livro de lançamentos do Banco do Cais.",
    chapter: 4,
    dated: "data",
    columns: [
      int("id", "Número do lançamento"),
      text("data", "AAAA-MM-DD"),
      text("origem", "Quem pagou"),
      text("destino", "Quem recebeu"),
      int("valor", "Em cruzeiros"),
      text("descricao", "Motivo declarado"),
    ],
  },
  {
    name: "encomendas",
    description: "Livro de pedidos do Ateliê Vasconcelos.",
    chapter: 5,
    columns: [
      int("id", "Número do pedido"),
      int("cliente_id", "Quem pediu", "pessoas.id"),
      text("data", "AAAA-MM-DD"),
      text("peca", "O que foi pedido"),
      int("valor", "Em cruzeiros"),
    ],
  },
  {
    name: "telefones",
    description: "Catálogo de linhas da cidade.",
    chapter: 5,
    columns: [
      text("numero", "Quatro algarismos"),
      text("titular", "Em nome de quem está a linha"),
      text("endereco", "Onde o aparelho toca"),
    ],
  },
  {
    name: "telefonemas",
    description: "Registro da central telefônica.",
    chapter: 5,
    dated: "data",
    columns: [
      int("id", "Número da ligação"),
      text("data", "AAAA-MM-DD"),
      text("hora", "HH:MM"),
      text("de_numero", "Quem ligou", "telefones.numero"),
      text("para_numero", "Quem recebeu", "telefones.numero"),
      int("minutos", "0 quando ninguém atendeu"),
    ],
  },
  {
    name: "veiculos",
    description: "Placas registradas na cidade.",
    chapter: 6,
    columns: [
      text("placa", "Placa do carro"),
      text("modelo", "Marca e modelo"),
      text("cor", "Cor do carro"),
      text("dono", "Em nome de quem está"),
    ],
  },
  {
    name: "pedagio",
    description: "Passagens pela Ponte do Cais.",
    chapter: 6,
    dated: "data",
    columns: [
      int("id", "Número da passagem"),
      text("data", "AAAA-MM-DD"),
      text("hora", "HH:MM"),
      text("placa", "Carro que passou", "veiculos.placa"),
      text("sentido", "Centro ou Cais"),
    ],
  },
  {
    name: "navios",
    description: "Navios atracados no porto.",
    chapter: 6,
    columns: [
      int("id", "Número do navio"),
      text("nome", "Nome do navio"),
      text("bandeira", "País de registro"),
      int("doca", "Onde está atracado"),
      text("partida", "AAAA-MM-DD HH:MM"),
    ],
  },
  {
    name: "cargas",
    description: "Volumes guardados nas docas.",
    chapter: 6,
    dated: "entrada_em",
    columns: [
      int("id", "Número do registro"),
      int("doca", "Doca onde está"),
      int("volume", "Numerado por doca, do 201 em diante"),
      text("conteudo", "O que foi declarado"),
      text("remetente", "Quem enviou"),
      text("destinatario", "Para quem vai"),
      int("navio_id", "Navio em que embarca", "navios.id"),
      text("entrada_em", "AAAA-MM-DD"),
    ],
  },
  {
    name: "copias_carbono",
    description: "Segunda via de tudo o que Dona Íris datilografou.",
    chapter: 7,
    dated: "data",
    columns: [
      int("codigo", "Número da ficha original", "ocorrencias.codigo"),
      text("data", "AAAA-MM-DD"),
      text("resumo", "Texto da ficha"),
    ],
  },
  {
    name: "remocoes",
    description: "Fichas retiradas da Matilde, com a chave usada.",
    chapter: 7,
    dated: "data",
    columns: [
      int("id", "Número da remoção"),
      int("codigo", "Ficha retirada", "copias_carbono.codigo"),
      text("data", "AAAA-MM-DD"),
      text("hora", "HH:MM"),
      text("chave", "Dono da chave usada"),
    ],
  },
  {
    name: "plantoes",
    description: "Escala de plantão da 4ª Delegacia.",
    chapter: 7,
    dated: "data",
    columns: [
      int("id", "Número da escala"),
      text("data", "AAAA-MM-DD"),
      text("turno", "dia ou noite"),
      int("agente_id", "Quem estava de plantão", "pessoas.id"),
    ],
  },
  {
    name: "extratos",
    description: "Extratos dos funcionários da Prefeitura, por ordem do juiz.",
    chapter: 8,
    dated: "data",
    columns: [
      int("id", "Número do lançamento"),
      text("titular", "Dono da conta"),
      text("data", "AAAA-MM-DD"),
      text("tipo", "entrada ou saida"),
      int("valor", "Em cruzeiros"),
      text("descricao", "Motivo declarado"),
    ],
  },
] as const satisfies readonly TableMeta[];

export type TableName = (typeof TABLES)[number]["name"];

export function tablesUpTo(chapter: number): TableMeta[] {
  return TABLES.filter((t) => t.chapter <= chapter);
}
