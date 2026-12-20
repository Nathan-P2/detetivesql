"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { BookOpen, Lightbulb, LoaderCircle, Play, Stamp, TriangleAlert } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { Backdrop } from "@/components/scene/Backdrop";
import { ResultTable } from "@/components/sql/ResultTable";
import { SchemaExplorer } from "@/components/sql/SchemaExplorer";
import { SqlEditor, type SqlEditorHandle } from "@/components/sql/SqlEditor";
import { playSfx } from "@/lib/audio/sfx";
import { CAST } from "@/lib/campaign/cast";
import { MANUAL } from "@/lib/campaign/manual";
import { missionXp, outfitOf, starsFor, type Save } from "@/lib/campaign/progress";
import { updateSave } from "@/lib/campaign/store";
import type { MissionStep, Mood } from "@/lib/campaign/types";
import type { Matilde } from "@/lib/sql/client";
import { adviceFor, isAccepted, isBreakthrough, printsAnswer, type QueryResult } from "@/lib/sql/engine";
import { tablesUpTo } from "@/lib/sql/schema";
import { Reward } from "./Reward";
import { Rich, Stars } from "./ui";
import "./mission.css";

const FRESH = { hints: 0, misses: 0, stars: 0 };
const HISTORY_LIMIT = 60;

type Tab = "missao" | "matilde" | "gavetas";
const TABS: { id: Tab; name: string }[] = [
  { id: "missao", name: "Missão" },
  { id: "matilde", name: "Matilde" },
  { id: "gavetas", name: "Gavetas" },
];

type Verdict = { kind: "miss" | "unprinted"; key: number };

export function Mission({
  step,
  chapter,
  save,
  matilde,
  onSolve,
  onEnd,
}: {
  step: MissionStep;
  chapter: number;
  save: Save;
  matilde: Matilde;
  /** The step is done: leaving now will not lose it. */
  onSolve: () => void;
  onEnd: () => void;
}) {
  const log = save.missions[step.id] ?? FRESH;
  const perks = save.perks;
  const worth = starsFor(log, perks);
  const person = CAST[step.from];
  const lesson = step.teaches && MANUAL[step.teaches];
  const tables = tablesUpTo(chapter);

  const id = useId();
  const editor = useRef<SqlEditorHandle>(null);
  const [tab, setTab] = useState<Tab>("missao");
  const [sql, setSql] = useState(perks.includes("rascunho") ? step.hints[1] : "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [asked, setAsked] = useState("");
  const [printed, setPrinted] = useState(false);
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [earned, setEarned] = useState<{ stars: number; gain: number } | null>(null);

  const advice = result && adviceFor(asked, result);
  const found = !!result && isBreakthrough(result, step.answer);
  const mood: Mood = earned
    ? "feliz"
    : verdict?.kind === "miss"
      ? "triste"
      : found
        ? "surpreso"
        : result?.error || advice
          ? "desconfiado"
          : "neutro";

  const keepLog = (change: Partial<typeof FRESH>) =>
    updateSave((s) => ({ missions: { ...s.missions, [step.id]: { ...(s.missions[step.id] ?? FRESH), ...change } } }));

  const run = async (text: string) => {
    if (busy || !text.trim()) return;
    setTab("matilde");
    setBusy(true);
    setVerdict(null);
    const next = await matilde.run(text);
    setBusy(false);
    setAsked(text);
    setResult(next);
    setPrinted((was) => was || printsAnswer(next, step.answer));
    if (next.error) playSfx("queryError", { enabled: save.sfx });
    else if (isBreakthrough(next, step.answer)) playSfx("clueFound", { enabled: save.sfx });
    else playSfx("queryRun", { enabled: save.sfx });
    updateSave((s) => ({
      queries: s.queries + 1,
      tampered: s.tampered || !!next.tampered,
      history: [text.trim(), ...s.history.filter((h) => h !== text.trim())].slice(0, HISTORY_LIMIT),
    }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!answer.trim()) return;
    const key = (verdict?.key ?? 0) + 1;
    if (!isAccepted(answer, step.answer)) {
      keepLog({ misses: log.misses + 1 });
      setVerdict({ kind: "miss", key });
      playSfx("wrongAnswer", { enabled: save.sfx });
    } else if (!printed) {
      setVerdict({ kind: "unprinted", key });
      playSfx("unprinted", { enabled: save.sfx });
    } else {
      const best = Math.max(log.stars, worth);
      setVerdict(null);
      setEarned({ stars: worth, gain: missionXp(best) - missionXp(log.stars) });
      keepLog({ stars: best });
      onSolve();
    }
  };

  const samplesOf = async (table: string) => {
    const { prints } = await matilde.run(`SELECT * FROM ${table} LIMIT 60`);
    const [print] = prints;
    return Object.fromEntries(
      (print?.columns ?? []).map((name, c) => {
        const seen = [...new Set(print.rows.map((row) => row[c]).filter((v) => v !== null))];
        return [name, `Por exemplo: ${seen.slice(0, 3).map((v) => String(v).slice(0, 40)).join(" · ")}`];
      })
    );
  };

  return (
    <div className="desk" data-tab={tab}>
      <Backdrop place="porao" still />
      <div className="desk-shade" />

      <div role="tablist" aria-label="Mesa de investigação" className="desk-tabs">
        {TABS.map(({ id: pane, name }) => (
          <button key={pane} type="button" role="tab" aria-selected={tab === pane} aria-controls={id + pane} onClick={() => setTab(pane)}>
            {name}
          </button>
        ))}
      </div>

      <div id={`${id}missao`} className="desk-pane desk-brief">
        <article className="paper memo">
          <header className="memo-head">
            <div className="memo-face">
              <Character who={step.from} mood={mood} look={save.look} stage={outfitOf(save)} />
            </div>
            <div className="min-w-0">
              <h1 className="headline text-[2.125rem] font-sans">{step.title}</h1>
              <p className="mt-1.5 font-sans leading-5">Pedido de {person.name}</p>
              <p className="mt-2 flex items-center gap-2 font-sans text-[0.9375rem]">
                Valendo <Stars earned={worth} />
              </p>
            </div>
          </header>
          <p className="leading-7">
            <Rich text={step.brief} />
          </p>
        </article>

        {step.pieces && (
          <section className="note-card">
            <h2 className="note-title">Monte a primeira pergunta</h2>
            <p className="text-muted">Toque nos pedaços, nesta ordem, e eles vão para o terminal.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {step.pieces.map((piece) => (
                <button
                  key={piece}
                  type="button"
                  className="btn btn-line font-mono"
                  onClick={() => {
                    setTab("matilde");
                    editor.current?.insert(piece);
                  }}
                >
                  {piece}
                </button>
              ))}
            </div>
          </section>
        )}

        {lesson && (
          <section className="note-card">
            <h2 className="note-title">
              <BookOpen size={18} aria-hidden className="text-amber" /> Técnica nova: {lesson.name}
            </h2>
            <p>{lesson.text}</p>
            <pre className="note-code">{lesson.example}</pre>
            <button
              type="button"
              className="btn btn-line mt-3"
              onClick={() => {
                setSql(lesson.example);
                void run(lesson.example);
              }}
            >
              <Play size={16} aria-hidden /> Testar o exemplo
            </button>
          </section>
        )}

        <section className="note-card">
          <h2 className="note-title">
            <Lightbulb size={18} aria-hidden className="text-amber" /> Caderno do Silva
          </h2>
          {step.hints.slice(0, log.hints).map((hint, i) =>
            i === 0 ? (
              <p key={i} className="rise font-typed leading-7">
                {hint}
              </p>
            ) : (
              <pre key={i} className="rise note-code">
                {hint}
              </pre>
            )
          )}
          {log.hints < 3 ? (
            <>
              {log.hints === 0 && <p className="text-muted">Ele passou por aqui antes de você. Três anotações sobre este caso.</p>}
              <button
                type="button"
                className="btn btn-line mt-3"
                onClick={() => {
                  keepLog({ hints: log.hints + 1 });
                  playSfx("hint", { enabled: save.sfx });
                }}
              >
                {["Abrir a primeira anotação", "Abrir o esqueleto da pergunta", "Abrir a pergunta inteira"][log.hints]}
              </button>
              <p className="mt-2 text-[0.9375rem] text-muted">
                {starsFor({ ...log, hints: log.hints + 1 }, perks) < worth ? "Custa uma estrela." : "Não custa nada."}
              </p>
            </>
          ) : (
            <button type="button" className="btn btn-line mt-3" onClick={() => setSql(step.hints[2])}>
              Copiar para o terminal
            </button>
          )}
        </section>
      </div>

      <div id={`${id}matilde`} className="desk-pane desk-matilde">
        <section aria-label="Terminal" className="terminal">
          <div className="terminal-editor">
            <SqlEditor ref={editor} value={sql} tables={tables} onChange={setSql} onRun={run} />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-2">
            <button type="button" className="btn btn-quiet" onClick={() => setSql("")} disabled={!sql}>
              Limpar
            </button>
            <p className="hidden text-[0.9375rem] text-muted xl:block">Cmd ou Ctrl + Enter</p>
            <button type="button" className="btn btn-amber" onClick={() => run(sql)} disabled={busy || !sql.trim()}>
              {busy ? <LoaderCircle size={18} aria-hidden className="animate-spin" /> : <Play size={18} aria-hidden />} Perguntar
            </button>
          </div>
        </section>

        <div className="printer" aria-live="polite" aria-busy={busy}>
          {!result && !busy && (
            <p className="m-auto max-w-[38ch] text-center leading-7 text-muted">
              {tables.length} gavetas na parede e nenhuma pergunta no papel. A Matilde está esperando.
            </p>
          )}
          {busy && <p className="m-auto text-muted">A Matilde está procurando.</p>}
          {!busy && result && (
            <div key={asked + result.ms} className="printer-feed">
              {found && (
                <p className="stamp stamp-in printer-stamp" role="status">
                  Está no papel
                </p>
              )}
              <ResultTable result={result} highlight={perks.includes("olho") ? step.answer : undefined} onPick={setAnswer} />
              {result.error && (
                <div role="alert" className="printer-jam shake">
                  <TriangleAlert size={22} aria-hidden className="mt-0.5 flex-none text-red-ink" />
                  <div>
                    <p className="font-semibold">A Matilde engasgou</p>
                    <p className="leading-6">{result.error.message}</p>
                    <p className="mt-1 font-mono text-[0.875rem] text-muted">{result.error.raw}</p>
                  </div>
                </div>
              )}
              {advice && <p className="printer-advice rise">{advice}</p>}
            </div>
          )}
        </div>
      </div>

      <div id={`${id}gavetas`} className="desk-pane desk-drawers">
        <h2 className="headline mb-3 text-2xl">Gavetas do arquivo</h2>
        <SchemaExplorer
          tables={tables}
          chapter={chapter}
          open={tables.find((t) => step.brief.includes(`\`${t.name}\``))?.name}
          onInsert={(text) => {
            setTab("matilde");
            editor.current?.insert(text);
          }}
          samplesOf={perks.includes("memoria") ? samplesOf : undefined}
        />
      </div>

      <form onSubmit={submit} className="answer" data-miss={verdict?.kind === "miss" ? verdict.key % 2 : undefined}>
        <label htmlFor={`${id}resposta`} className="answer-label">
          {step.question} <span>{step.format}.</span>
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}resposta`}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="Toque em uma célula do papel ou escreva"
            autoComplete="off"
            aria-describedby={`${id}veredito`}
          />
          <button type="submit" className="btn btn-amber flex-none" disabled={!answer.trim()}>
            <Stamp size={18} aria-hidden /> Carimbar
          </button>
        </div>
        <p id={`${id}veredito`} role="status" className="answer-verdict">
          {verdict?.kind === "miss" && `Não bate com o arquivo. O formato é este: ${step.format.toLowerCase()}.`}
          {verdict?.kind === "unprinted" && "Pode ser. Só que, sem impressão da Matilde, isso não vale como prova. Pergunte a ela."}
        </p>
      </form>

      <Reward
        open={!!earned}
        stamp="Prova nova"
        title={step.clue.title}
        text={step.clue.text}
        stars={earned?.stars}
        gain={earned?.gain ?? 0}
        save={save}
        onEnd={onEnd}
      />
    </div>
  );
}
