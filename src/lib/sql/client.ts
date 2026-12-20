import type { QueryResult } from "./engine";
import type { WorkerRequest, WorkerResponse } from "./worker";

const TIMEOUT_MS = 4000;

/** Matilde lives in a worker, so a join without ON can be unplugged instead of freezing the game. */
export class Matilde {
  private worker: Worker | null = null;
  private nextId = 1;
  private warm: Promise<unknown> | null = null;

  constructor(private chapter: number) {}

  /** Loading the database takes longer than any question, so it has its own, longer limit. */
  warmUp(): Promise<unknown> {
    return (this.warm ??= this.ask("SELECT 1", 20_000));
  }

  async run(sql: string): Promise<QueryResult> {
    await this.warmUp();
    return this.ask(sql, TIMEOUT_MS);
  }

  close() {
    this.worker?.terminate();
    this.worker = null;
    this.warm = null;
  }

  private ask(sql: string, timeout: number): Promise<QueryResult> {
    const worker = (this.worker ??= new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }));
    const request: WorkerRequest = { id: this.nextId++, chapter: this.chapter, sql };
    return new Promise((resolve) => {
      const finish = (result: QueryResult) => {
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
        resolve(result);
      };
      const fail = (message: string, raw: string) => {
        if (this.worker === worker) this.close();
        finish({ prints: [], ms: timeout, error: { message, raw } });
      };
      const onMessage = ({ data }: MessageEvent<WorkerResponse>) => {
        if (data.id === request.id) finish(data.result);
      };
      const onError = (event: ErrorEvent) =>
        fail("A Matilde não ligou. Verifique a conexão e rode a pergunta de novo.", event.message || "worker error");
      const timer = setTimeout(
        () =>
          fail(
            "A Matilde esquentou e eu puxei a tomada. Linhas demais: quase sempre é um JOIN sem ON. Ela já está voltando.",
            `interrompida depois de ${timeout / 1000} segundos`
          ),
        timeout
      );
      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      worker.postMessage(request);
    });
  }
}
