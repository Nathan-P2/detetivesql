"use client";

import { useEffect, useEffectEvent, useState, ViewTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, NotebookPen, Volume2, VolumeX } from "lucide-react";
import { Backdrop } from "@/components/scene/Backdrop";
import { CHAPTERS } from "@/lib/campaign/chapters";
import { owesPerk, type Save } from "@/lib/campaign/progress";
import { placeBefore } from "@/lib/campaign/stage";
import { updateSave, useSave } from "@/lib/campaign/store";
import type { Chapter } from "@/lib/campaign/types";
import { Matilde } from "@/lib/sql/client";
import { Accuse } from "./Accuse";
import { ChapterReport } from "./ChapterReport";
import { Confront } from "./Confront";
import { Finale } from "./Finale";
import { Mission } from "./Mission";
import { Notebook } from "./Notebook";
import { RankUp } from "./RankUp";
import { Scene } from "./Scene";
import "./chapter.css";

function TitleCard({ chapter, onStart, locked }: { chapter: Chapter; onStart?: () => void; locked?: boolean }) {
  const start = useEffectEvent((event: KeyboardEvent) => {
    if (!onStart || (event.key !== "Enter" && event.key !== " ") || (event.target as HTMLElement).closest("a, button") || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    onStart();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => start(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div className="title-card">
      <ViewTransition name={`capitulo-${chapter.number}`}>
        <div className="title-card-set">
          <Backdrop place={chapter.place} />
        </div>
      </ViewTransition>
      <div className="title-card-text">
        <p className="rise font-typed text-xl">Capítulo {chapter.number}</p>
        <h1 className="headline" aria-label={chapter.title}>
          {chapter.title.split(" ").map((word, i) => (
            <span key={i} aria-hidden className="rise" style={{ "--i": i + 2 } as React.CSSProperties}>
              {word}
            </span>
          ))}
        </h1>
        {locked ? (
          <>
            <p className="mt-5 text-xl leading-8">Este capítulo ainda está lacrado. A história anda na ordem.</p>
            <Link href="/quadro" className="btn btn-amber mt-7">
              Ir para o quadro
            </Link>
          </>
        ) : (
          <>
            <p className="rise mt-5 font-typed text-xl leading-8" style={{ "--i": 8 } as React.CSSProperties}>
              {chapter.when}
            </p>
            <button type="button" className="btn btn-amber mt-7" onClick={onStart} disabled={!onStart}>
              Entrar em cena <ArrowRight size={18} aria-hidden />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Keeps the best marks, but the chapter starts over with clean counters. */
function replay(save: Save, { number }: Chapter): Partial<Save> {
  const mine = (id: string) => id.startsWith(`${number}.`);
  return {
    steps: { ...save.steps, [number]: 0 },
    missions: Object.fromEntries(
      Object.entries(save.missions).map(([id, log]) => [id, mine(id) ? { ...log, hints: 0, misses: 0 } : log])
    ),
    confronts: Object.fromEntries(
      Object.entries(save.confronts).map(([id, log]) => [id, mine(id) ? { ...log, misses: 0 } : log])
    ),
  };
}

function Player({ chapter, save }: { chapter: Chapter; save: Save }) {
  const { number, steps } = chapter;
  const reached = save.steps[number] ?? 0;
  /** Runs behind `reached` while the reward of a step is on the screen. */
  const [at, setAt] = useState(reached);
  const [opened, setOpened] = useState(reached > 0);
  const [notebook, setNotebook] = useState(false);
  const [matilde] = useState(() => new Matilde(number));
  useEffect(() => {
    void matilde.warmUp();
    return () => matilde.close();
  }, [matilde]);

  const step = steps[at];
  const solve = () =>
    updateSave((s) => ({
      steps: { ...s.steps, [number]: at + 1 },
      chapter: at + 1 === steps.length ? Math.max(s.chapter, number + 1) : s.chapter,
    }));
  const end = () => {
    solve();
    setAt(at + 1);
  };

  let stage;
  if (!opened) stage = <TitleCard chapter={chapter} onStart={() => setOpened(true)} />;
  else if (owesPerk(save) && at === reached) stage = <RankUp key={save.perks.length} save={save} />;
  else if (!step)
    stage = (
      <ChapterReport
        chapter={chapter}
        save={save}
        onReplay={() => {
          updateSave((s) => replay(s, chapter));
          setAt(0);
          setOpened(false);
        }}
        onDecide={
          steps.at(-1)?.kind === "ending"
            ? () => {
                updateSave((s) => ({ steps: { ...s.steps, [number]: steps.length - 1 } }));
                setAt(steps.length - 1);
              }
            : undefined
        }
      />
    );
  else {
    const common = { save, onEnd: end };
    stage =
      step.kind === "scene" ? (
        <Scene key={step.id} id={step.id} script={step.script} start={placeBefore(chapter, at)} {...common} />
      ) : step.kind === "mission" ? (
        <Mission key={step.id} step={step} chapter={number} matilde={matilde} onSolve={solve} {...common} />
      ) : step.kind === "confront" ? (
        <Confront key={step.id} step={step} chapter={number} onSolve={solve} {...common} />
      ) : step.kind === "accuse" ? (
        <Accuse key={step.id} step={step} chapter={number} onSolve={solve} {...common} />
      ) : (
        <Finale key={step.id} step={step} {...common} />
      );
  }

  return (
    <>
      <header className="bar">
        <Link href="/quadro" className="btn btn-quiet" aria-label="Voltar ao quadro">
          <ArrowLeft size={20} aria-hidden /> <span className="hidden sm:inline">Quadro</span>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{chapter.title}</p>
          <ol className="bar-steps" role="img" aria-label={`Passo ${Math.min(at + 1, steps.length)} de ${steps.length}`}>
            {steps.map((s, i) => (
              <li key={s.id} data-state={i < at ? "done" : i === at ? "now" : undefined} />
            ))}
          </ol>
        </div>
        <button
          type="button"
          className="btn btn-quiet btn-icon"
          aria-label="Vozes"
          aria-pressed={save.voices}
          title={save.voices ? "Desligar as vozes" : "Ligar as vozes"}
          onClick={() => updateSave((s) => ({ voices: !s.voices }))}
        >
          {save.voices ? <Volume2 size={20} className="text-amber" /> : <VolumeX size={20} />}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setNotebook(true)} aria-label="Abrir o caderno">
          <NotebookPen size={20} aria-hidden /> <span className="hidden sm:inline">Caderno</span>
        </button>
      </header>
      <main>{stage}</main>
      <Notebook open={notebook} onClose={() => setNotebook(false)} save={save} />
    </>
  );
}

export function ChapterPlayer({ number }: { number: number }) {
  const save = useSave();
  const chapter = CHAPTERS[number - 1];
  if (save?.name && number <= save.chapter) return <Player chapter={chapter} save={save} />;
  return (
    <main>
      <TitleCard chapter={chapter} locked={!!save} />
    </main>
  );
}
