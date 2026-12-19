export const SCHEMA_DDL = `
CREATE TABLE crime_reports (
  id INTEGER PRIMARY KEY,
  case_code TEXT NOT NULL,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  incident_date TEXT NOT NULL,
  incident_time TEXT NOT NULL,
  summary TEXT NOT NULL,
  reported_by TEXT NOT NULL
);

CREATE TABLE suspects (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  alias TEXT,
  role TEXT NOT NULL,
  age INTEGER NOT NULL,
  has_criminal_record INTEGER NOT NULL,
  motive_notes TEXT NOT NULL,
  alibi_location TEXT NOT NULL
);

CREATE TABLE interviews (
  id INTEGER PRIMARY KEY,
  suspect_id INTEGER NOT NULL,
  interview_date TEXT NOT NULL,
  statement TEXT NOT NULL,
  interviewer TEXT NOT NULL,
  FOREIGN KEY (suspect_id) REFERENCES suspects(id)
);

CREATE TABLE access_logs (
  id INTEGER PRIMARY KEY,
  suspect_id INTEGER NOT NULL,
  location TEXT NOT NULL,
  entry_time TEXT NOT NULL,
  exit_time TEXT NOT NULL,
  badge_status TEXT NOT NULL,
  FOREIGN KEY (suspect_id) REFERENCES suspects(id)
);

CREATE TABLE financial_records (
  id INTEGER PRIMARY KEY,
  suspect_id INTEGER NOT NULL,
  record_date TEXT NOT NULL,
  amount REAL NOT NULL,
  transaction_type TEXT NOT NULL,
  counterparty TEXT NOT NULL,
  description TEXT NOT NULL,
  FOREIGN KEY (suspect_id) REFERENCES suspects(id)
);

CREATE TABLE evidence (
  id INTEGER PRIMARY KEY,
  location_found TEXT NOT NULL,
  item_type TEXT NOT NULL,
  description TEXT NOT NULL,
  linked_suspect_id INTEGER,
  collected_at TEXT NOT NULL,
  FOREIGN KEY (linked_suspect_id) REFERENCES suspects(id)
);
`;

export interface ColumnMeta {
  name: string;
  type: string;
  description: string;
  fk?: string;
}

export interface TableMeta {
  name: string;
  description: string;
  columns: ColumnMeta[];
}

export const SCHEMA_METADATA: TableMeta[] = [
  {
    name: "crime_reports",
    description: "Boletins de ocorrência registrados na delegacia.",
    columns: [
      { name: "id", type: "INTEGER", description: "ID único do boletim" },
      { name: "case_code", type: "TEXT", description: "Código oficial do caso" },
      { name: "title", type: "TEXT", description: "Título da ocorrência" },
      { name: "location", type: "TEXT", description: "Local do crime" },
      { name: "incident_date", type: "TEXT", description: "Data (YYYY-MM-DD)" },
      { name: "incident_time", type: "TEXT", description: "Hora aproximada (HH:MM)" },
      { name: "summary", type: "TEXT", description: "Resumo dos fatos" },
      { name: "reported_by", type: "TEXT", description: "Quem registrou a queixa" },
    ],
  },
  {
    name: "suspects",
    description: "Fichas criminais e perfis dos suspeitos investigados.",
    columns: [
      { name: "id", type: "INTEGER", description: "ID único do suspeito" },
      { name: "name", type: "TEXT", description: "Nome completo" },
      { name: "alias", type: "TEXT", description: "Codinome ou apelido (pode ser NULL)" },
      { name: "role", type: "TEXT", description: "Ocupação / vínculo com o local" },
      { name: "age", type: "INTEGER", description: "Idade" },
      { name: "has_criminal_record", type: "INTEGER", description: "1 = ficha suja, 0 = limpo" },
      { name: "motive_notes", type: "TEXT", description: "Possível motivação" },
      { name: "alibi_location", type: "TEXT", description: "Onde alega ter estado" },
    ],
  },
  {
    name: "interviews",
    description: "Transcrições dos depoimentos colhidos.",
    columns: [
      { name: "id", type: "INTEGER", description: "ID do depoimento" },
      { name: "suspect_id", type: "INTEGER", description: "ID do suspeito", fk: "suspects.id" },
      { name: "interview_date", type: "TEXT", description: "Data do interrogatório" },
      { name: "statement", type: "TEXT", description: "Declaração prestada" },
      { name: "interviewer", type: "TEXT", description: "Detetive responsável" },
    ],
  },
  {
    name: "access_logs",
    description: "Registros eletrônicos de entrada e saída por crachá.",
    columns: [
      { name: "id", type: "INTEGER", description: "ID do registro" },
      { name: "suspect_id", type: "INTEGER", description: "ID do suspeito", fk: "suspects.id" },
      { name: "location", type: "TEXT", description: "Setor / sala acessada" },
      { name: "entry_time", type: "TEXT", description: "Horário de entrada (HH:MM)" },
      { name: "exit_time", type: "TEXT", description: "Horário de saída (HH:MM)" },
      { name: "badge_status", type: "TEXT", description: "VALID, CLONED, EXPIRED, etc." },
    ],
  },
  {
    name: "financial_records",
    description: "Movimentações bancárias e transferências rastreadas.",
    columns: [
      { name: "id", type: "INTEGER", description: "ID da transação" },
      { name: "suspect_id", type: "INTEGER", description: "ID do suspeito", fk: "suspects.id" },
      { name: "record_date", type: "TEXT", description: "Data da movimentação" },
      { name: "amount", type: "REAL", description: "Valor da operação" },
      { name: "transaction_type", type: "TEXT", description: "WIRE_IN, WIRE_OUT, CASH, etc." },
      { name: "counterparty", type: "TEXT", description: "Origem ou destino" },
      { name: "description", type: "TEXT", description: "Descrição / observação" },
    ],
  },
  {
    name: "evidence",
    description: "Provas físicas coletadas pela perícia.",
    columns: [
      { name: "id", type: "INTEGER", description: "ID da evidência" },
      { name: "location_found", type: "TEXT", description: "Onde foi encontrada" },
      { name: "item_type", type: "TEXT", description: "Categoria do item" },
      { name: "description", type: "TEXT", description: "Detalhes periciais" },
      { name: "linked_suspect_id", type: "INTEGER", description: "Suspeito ligado (ou NULL)", fk: "suspects.id" },
      { name: "collected_at", type: "TEXT", description: "Data/hora da coleta" },
    ],
  },
];

export const SQL_CHEAT_SHEET = [
  {
    chapter: "Capítulo 1 — Consultas Básicas",
    commands: [
      { syntax: "SELECT * FROM tabela;", desc: "Lista todas as colunas e linhas de uma tabela." },
      { syntax: "SELECT col1, col2 FROM tabela;", desc: "Seleciona apenas as colunas desejadas." },
      { syntax: "WHERE coluna = 'valor'", desc: "Filtra linhas que correspondem exatamente ao valor." },
      { syntax: "WHERE coluna LIKE '%texto%'", desc: "Busca parcial de texto (% substitui qualquer caractere)." },
    ],
  },
  {
    chapter: "Capítulo 2 — Filtros e Ordenação",
    commands: [
      { syntax: "WHERE cond1 AND cond2", desc: "Exige que ambas as condições sejam verdadeiras." },
      { syntax: "WHERE cond1 OR cond2", desc: "Aceita se pelo menos uma condição for verdadeira." },
      { syntax: "WHERE hora BETWEEN '22:00' AND '23:30'", desc: "Filtra valores dentro de um intervalo." },
      { syntax: "ORDER BY coluna DESC LIMIT 5", desc: "Ordena do maior para o menor e limita a 5 resultados." },
    ],
  },
  {
    chapter: "Capítulo 3 — Cruzando Tabelas e Agregações",
    commands: [
      { syntax: "FROM a INNER JOIN b ON a.id = b.suspect_id", desc: "Combina registros relacionados entre duas tabelas." },
      { syntax: "SELECT suspect_id, SUM(amount) FROM ...", desc: "Soma valores (também existem COUNT, AVG, MAX)." },
      { syntax: "GROUP BY suspect_id", desc: "Agrupa linhas para aplicar funções de agregação." },
      { syntax: "HAVING SUM(amount) > 40000", desc: "Filtra grupos já agregados (diferente do WHERE)." },
    ],
  },
  {
    chapter: "Capítulo 4 — Investigação Avançada",
    commands: [
      { syntax: "JOIN tabela1 ... JOIN tabela2 ...", desc: "Encadeia múltiplos JOINs para cruzar 3 ou mais tabelas." },
      { syntax: "LEFT JOIN evidence e ON s.id = e.linked_suspect_id", desc: "Mantém todos os registros da esquerda mesmo sem correspondência." },
      { syntax: "WHERE id IN (SELECT suspect_id FROM ...)", desc: "Subquery: usa o resultado de uma consulta dentro de outra." },
    ],
  },
];
