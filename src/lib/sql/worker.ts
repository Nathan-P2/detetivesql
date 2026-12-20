import initSqlJs, { type Database } from "sql.js";
import { fillArchive, runQuery, type QueryResult } from "./engine";

export type WorkerRequest = { id: number; chapter: number; sql: string };
export type WorkerResponse = { id: number; result: QueryResult };

let db: Promise<Database> | null = null;

async function open(chapter: number): Promise<Database> {
  const SQL = await initSqlJs({ locateFile: () => "/sql-wasm.wasm" });
  const database = new SQL.Database();
  fillArchive(database, chapter);
  return database;
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  db ??= open(data.chapter);
  const response: WorkerResponse = { id: data.id, result: runQuery(await db, data.sql) };
  self.postMessage(response);
};
