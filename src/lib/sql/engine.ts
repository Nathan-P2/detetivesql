import type { Database } from "sql.js";
import { rowsOf, type Row } from "@/lib/campaign/archive";
import { tablesUpTo } from "./schema";

export const PRINT_LIMIT = 200;

/** One result table, as Matilde prints it. */
export interface Print {
  columns: string[];
  rows: Row[];
  /** Real row count; `rows` stops at PRINT_LIMIT. */
  total: number;
}

export interface QueryResult {
  prints: Print[];
  ms: number;
  error?: { message: string; raw: string };
  /** The player tried to change the archive. */
  tampered?: boolean;
}

export function fillArchive(db: Database, chapter: number): void {
  for (const table of tablesUpTo(chapter)) {
    const columns = table.columns.map((c) => `${c.name} ${c.type}`).join(", ");
    db.run(`CREATE TABLE ${table.name} (${columns})`);
    const insert = db.prepare(`INSERT INTO ${table.name} VALUES (${table.columns.map(() => "?").join(", ")})`);
    for (const row of rowsOf(table, chapter)) insert.run(row);
    insert.free();
  }
}

const BLANKS = "A pergunta ainda tem lacunas. Troque cada ___ pelo que falta.";
const ERRORS: [RegExp, (found: string) => string][] = [
  [/___/, () => BLANKS],
  [/readonly database/, () => "O arquivo é só para leitura. Comece a pergunta com SELECT."],
  [/no such table: (.+)/, (t) => `Não existe gaveta chamada "${t}". Confira os nomes na lista de gavetas.`],
  [/no such column: (\w+\.\w+)/, (c) => `Não existe "${c}". Confira o apelido da gaveta e o nome da coluna.`],
  [/no such column: "?([^"\s]+)/, (c) => `Não existe coluna "${c}" nessas gavetas. Se for um texto, ele vai entre aspas simples: '${c}'.`],
  [/ambiguous column name: (.+)/, (c) => `"${c}" existe em mais de uma gaveta. Diga de qual: gaveta.${c}.`],
  [/no such function: (.+)/, (f) => `A Matilde não conhece a função ${f}.`],
  [/misuse of aggregate/, () => "COUNT, SUM e companhia não entram no WHERE. Filtre grupos com HAVING, depois do GROUP BY."],
  [/HAVING clause on a non-aggregate/, () => "HAVING só funciona depois de um GROUP BY."],
  [/ORDER BY clause should come before|LIMIT clause should come before/, () => "Num UNION, o ORDER BY e o LIMIT ficam só no final de tudo."],
  [/SELECTs to the left and right/, () => "Os dois lados do UNION precisam ter o mesmo número de colunas."],
  [/unrecognized token/, () => "Alguma aspa abriu e não fechou."],
  [/incomplete input/, () => "A pergunta terminou no meio. Falta alguma coisa depois da última palavra."],
  [/near "([^"]+)": syntax error/, (w) => `Ela se perdeu perto de "${w}". Veja a vírgula, a aspa ou a ordem: SELECT, FROM, WHERE, GROUP BY, ORDER BY, LIMIT.`],
];

function explain(raw: string): string {
  for (const [pattern, message] of ERRORS) {
    const match = raw.match(pattern);
    if (match) return message(match[1] ?? "");
  }
  return "A Matilde não entendeu a pergunta.";
}

/** Runs every statement in the text. Reading is the only thing allowed. */
export function runQuery(db: Database, sql: string): QueryResult {
  const start = performance.now();
  const prints: Print[] = [];
  const done = (extra: Partial<QueryResult> = {}): QueryResult => ({
    prints,
    ms: Math.round(performance.now() - start),
    ...extra,
  });
  try {
    db.run("PRAGMA query_only = ON");
    for (const statement of db.iterateStatements(sql)) {
      const columns = statement.getColumnNames();
      const print: Print = { columns, rows: [], total: 0 };
      while (statement.step()) {
        print.total++;
        if (print.rows.length < PRINT_LIMIT) print.rows.push(statement.get() as Row);
      }
      if (columns.length > 0) prints.push(print);
    }
    return done();
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return done({ error: { message: explain(raw), raw }, tampered: /readonly database/.test(raw) });
  }
}

/** Advice for queries that run but answer nothing, the silent mistakes of whoever is learning. */
export function adviceFor(sql: string, result: QueryResult): string | null {
  if (result.error) return null;
  if (sql.includes("___")) return BLANKS;
  if (result.prints.at(-1)?.total !== 0) return null;
  if (/(=|<>|!=)\s*null/i.test(sql)) return "Vazio não é igual a nada. Use IS NULL ou IS NOT NULL.";
  if (/like\s+'[^'%_]*'/i.test(sql)) return "LIKE sem % só acha o texto exato. Coloque % onde pode vir qualquer coisa: '%pedaço%'.";
  if (/'\d{1,2}\/\d{1,2}(\/\d{2,4})?'/.test(sql)) return "As datas são guardadas assim: '1954-11-14'.";
  return "Nenhuma linha passou pelo filtro. Confira acentos, maiúsculas e se uma condição não briga com a outra.";
}

export function normalizeAnswer(value: string): string {
  const text = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/^(r\$|cr\$)\s*/, "")
    .replace(/\s+/g, " ")
    .replace(/[.!]$/, "");
  return /^\d{1,3}(\.\d{3})+$/.test(text) ? text.replaceAll(".", "") : text;
}

export function isAccepted(input: string, accepted: readonly string[]): boolean {
  const value = normalizeAnswer(input);
  return value !== "" && accepted.some((a) => normalizeAnswer(a) === value);
}

/** True when the accepted answer is readable in what was printed, as a cell or as the number of rows. */
export function printsAnswer(result: QueryResult, accepted: readonly string[]): boolean {
  return result.prints.some(
    (p) =>
      accepted.includes(String(p.total)) ||
      p.rows.some((row) => row.some((cell) => cell !== null && isAccepted(String(cell), accepted)))
  );
}

/** A result short enough to read, with the answer in it: the moment to ring the bell. */
export function isBreakthrough(result: QueryResult, accepted: readonly string[]): boolean {
  const last = result.prints.at(-1);
  if (!last || last.total === 0 || last.total > 12) return false;
  // A small number such as 14 turns up by chance in ids and hours: only count it alone.
  if (accepted.some((a) => /^\d{1,2}$/.test(a)) && last.total > 1) return false;
  return printsAnswer({ ...result, prints: [last] }, accepted);
}
