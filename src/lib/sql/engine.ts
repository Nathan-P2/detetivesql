import type { Database, SqlJsStatic } from "sql.js";
import type { CaseDataset } from "@/lib/ai/case-schema";
import { SCHEMA_DDL } from "./schema";

export interface QueryResult {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  durationMs: number;
  error?: string;
}

let browserSqlPromise: Promise<SqlJsStatic> | null = null;

async function getBrowserSqlJs(): Promise<SqlJsStatic> {
  if (!browserSqlPromise) {
    browserSqlPromise = (async () => {
      const initSqlJs = (await import("sql.js")).default;
      return initSqlJs({
        locateFile: () => "/sql-wasm.wasm",
      });
    })();
  }
  return browserSqlPromise;
}

export async function createBrowserDatabase(dataset: CaseDataset): Promise<Database> {
  const SQL = await getBrowserSqlJs();
  const db = new SQL.Database();
  populateDatabase(db, dataset);
  return db;
}

export async function createServerDatabase(dataset: CaseDataset): Promise<Database> {
  const path = await import("path");
  const initSqlJs = (await import("sql.js")).default;
  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      path.join(process.cwd(), "node_modules/sql.js/dist", file),
  });
  const db = new SQL.Database();
  populateDatabase(db, dataset);
  return db;
}

export function populateDatabase(db: Database, dataset: CaseDataset): void {
  db.run(SCHEMA_DDL);

  const insertReport = db.prepare(
    "INSERT INTO crime_reports (id, case_code, title, location, incident_date, incident_time, summary, reported_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  for (const r of dataset.crime_reports) {
    insertReport.run([
      r.id,
      r.case_code,
      r.title,
      r.location,
      r.incident_date,
      r.incident_time,
      r.summary,
      r.reported_by,
    ]);
  }
  insertReport.free();

  const insertSuspect = db.prepare(
    "INSERT INTO suspects (id, name, alias, role, age, has_criminal_record, motive_notes, alibi_location) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  for (const s of dataset.suspects) {
    insertSuspect.run([
      s.id,
      s.name,
      s.alias,
      s.role,
      s.age,
      s.has_criminal_record,
      s.motive_notes,
      s.alibi_location,
    ]);
  }
  insertSuspect.free();

  const insertInterview = db.prepare(
    "INSERT INTO interviews (id, suspect_id, interview_date, statement, interviewer) VALUES (?, ?, ?, ?, ?)"
  );
  for (const i of dataset.interviews) {
    insertInterview.run([i.id, i.suspect_id, i.interview_date, i.statement, i.interviewer]);
  }
  insertInterview.free();

  const insertAccess = db.prepare(
    "INSERT INTO access_logs (id, suspect_id, location, entry_time, exit_time, badge_status) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const a of dataset.access_logs) {
    insertAccess.run([a.id, a.suspect_id, a.location, a.entry_time, a.exit_time, a.badge_status]);
  }
  insertAccess.free();

  const insertFinancial = db.prepare(
    "INSERT INTO financial_records (id, suspect_id, record_date, amount, transaction_type, counterparty, description) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  for (const f of dataset.financial_records) {
    insertFinancial.run([
      f.id,
      f.suspect_id,
      f.record_date,
      f.amount,
      f.transaction_type,
      f.counterparty,
      f.description,
    ]);
  }
  insertFinancial.free();

  const insertEvidence = db.prepare(
    "INSERT INTO evidence (id, location_found, item_type, description, linked_suspect_id, collected_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const e of dataset.evidence) {
    insertEvidence.run([
      e.id,
      e.location_found,
      e.item_type,
      e.description,
      e.linked_suspect_id,
      e.collected_at,
    ]);
  }
  insertEvidence.free();
}

const FORBIDDEN_KEYWORDS =
  /^\s*(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|REPLACE|ATTACH|DETACH|PRAGMA|VACUUM)\b/i;

function stripLeadingComments(sql: string): string {
  return sql
    .replace(/^\s*(--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*/g, "")
    .trim();
}

function translateSqliteError(message: string): string {
  if (message.includes("no such table:")) {
    const table = message.split("no such table:")[1]?.trim() ?? "";
    return `Tabela não encontrada: "${table}". Confira a aba Tabelas (Schema) para ver os nomes exatos. (${message})`;
  }
  if (message.includes("no such column:")) {
    const col = message.split("no such column:")[1]?.trim() ?? "";
    return `Coluna não encontrada: "${col}". Verifique a ortografia ou use o prefixo da tabela no JOIN. (${message})`;
  }
  if (message.includes("ambiguous column name:")) {
    const col = message.split("ambiguous column name:")[1]?.trim() ?? "";
    return `Coluna ambígua: "${col}" existe em mais de uma tabela. Use alias (ex: s.${col}). (${message})`;
  }
  if (message.includes("syntax error")) {
    return `Erro de sintaxe SQL perto de alguma palavra-chave ou aspas. Verifique vírgulas, parênteses e aspas simples ('texto'). (${message})`;
  }
  return message;
}

export function executeReadOnlyQuery(db: Database, rawSql: string): QueryResult {
  const start = performance.now();
  const cleaned = stripLeadingComments(rawSql);

  if (!cleaned) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs: 0,
      error: "Digite uma consulta SQL (ex: SELECT * FROM crime_reports;) antes de executar.",
    };
  }

  if (FORBIDDEN_KEYWORDS.test(cleaned)) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs: 0,
      error:
        "Acesso negado: você não pode adulterar os arquivos da delegacia. Use apenas consultas de leitura (SELECT).",
    };
  }

  try {
    const results = db.exec(cleaned);
    const durationMs = Math.round((performance.now() - start) * 10) / 10;

    if (!results || results.length === 0) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        durationMs,
      };
    }

    const lastResult = results[results.length - 1];
    return {
      columns: lastResult.columns,
      rows: lastResult.values as (string | number | null)[][],
      rowCount: lastResult.values.length,
      durationMs,
    };
  } catch (err) {
    const durationMs = Math.round((performance.now() - start) * 10) / 10;
    const rawMsg = err instanceof Error ? err.message : String(err);
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs,
      error: translateSqliteError(rawMsg),
    };
  }
}

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/r\$\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isAnswerCorrect(input: string, acceptedAnswers: string[]): boolean {
  const normalizedInput = normalizeAnswer(input);
  if (!normalizedInput) return false;
  return acceptedAnswers.some((ans) => normalizeAnswer(ans) === normalizedInput);
}

export function checkResultContainsClue(
  result: QueryResult,
  keyMatchValues: string[]
): boolean {
  if (result.error || result.rowCount === 0 || keyMatchValues.length === 0) {
    return false;
  }
  const normalizedKeys = keyMatchValues.map(normalizeAnswer);
  for (const row of result.rows) {
    for (const cell of row) {
      if (cell === null || cell === undefined) continue;
      const cellNorm = normalizeAnswer(String(cell));
      if (normalizedKeys.some((k) => cellNorm.includes(k))) {
        return true;
      }
    }
  }
  return false;
}
