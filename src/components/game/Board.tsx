"use client";

import { useLayoutEffect, useState, ViewTransition, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, House, LockKeyhole, NotebookPen } from "lucide-react";
import { Backdrop } from "@/components/scene/Backdrop";
import { CHAPTERS } from "@/lib/campaign/chapters";
import { chapterStars, isFinished, type Save } from "@/lib/campaign/progress";
import { updateSave, useSave } from "@/lib/campaign/store";
import type { Chapter } from "@/lib/campaign/types";
import { Enlist } from "./Enlist";
import { Notebook } from "./Notebook";
import { Profile } from "./Profile";
import { Stars } from "./ui";
import "./board.css";

/** The red thread goes from pin to pin, up to the chapter that is open. */
function Thread({ cols, to }: { cols: number; to: number }) {
  const rows = Math.ceil(CHAPTERS.length / cols);
  const pins = CHAPTERS.slice(0, to).map((_, i) => `${((i % cols) + 0.5) * (100 / cols)} ${Math.floor(i / cols) * (100 / rows)}`);
  return (
    <svg className="thread" data-cols={cols} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d={`M${pins.join(" L")}`} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Photo({ chapter, save }: { chapter: Chapter; save: Save }) {
  const { number, title, place, steps } = chapter;
  const style = { "--turn": `${[-2.2, 1.4, -0.8, 2.4, 1.8, -1.6, 2.1, -1.2][number - 1]}deg`, "--i": number } as CSSProperties;

  if (number > save.chapter) {
    return (
      <div className="photo rise" style={style}>
        <div className="photo-print photo-sealed">
          <LockKeyhole size={30} strokeWidth={1.5} aria-hidden />
        </div>
        <p>
          <span className="sr-only">Lacrado: </span>Capítulo {number}
        </p>
      </div>
    );
  }
  const { earned, total } = chapterStars(save, number);
  const current = number === save.chapter;
  const at = save.steps[number] ?? 0;
  return (
    <Link prefetch href={`/capitulo/${number}`} className="photo rise" data-current={current || undefined} style={style}>
      <ViewTransition name={`capitulo-${number}`}>
        <div className="photo-print">
          <Backdrop place={place} still />
        </div>
      </ViewTransition>
      <p>
        {number}. {title}
      </p>
      <p className="photo-foot">
        {current && at === 0 ? "Caso aberto" : current ? `Passo ${at + 1} de ${steps.length}` : <Stars earned={earned} total={total} size={14} />}
      </p>
    </Link>
  );
}

function Wall({ save }: { save: Save }) {
  const [notebook, setNotebook] = useState(false);
  const done = isFinished(save);
  const current = CHAPTERS.find((c) => c.number === save.chapter);
  const started = save.chapter > 1 || (save.steps[1] ?? 0) > 0;
  return (
    <div className="wall">
      <aside className="wall-side">
        <Profile save={save} />
      </aside>
      <main className="wall-main">
        <header>
          <div>
            <h1 className="headline text-5xl lg:text-7xl">{done ? "Caso encerrado" : "O Barão do Cais"}</h1>
            <p className="mt-2 max-w-[52ch] text-lg leading-7 text-muted">
              {current ? current.teaser : "O quadro está completo. Volte a qualquer capítulo para buscar as estrelas que faltam."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {current && (
              <Link prefetch href={`/capitulo/${current.number}`} className="btn btn-amber">
                {started ? "Continuar a investigação" : "Começar a investigação"} <ArrowRight size={18} aria-hidden />
              </Link>
            )}
            <button type="button" className="btn btn-line" onClick={() => setNotebook(true)}>
              <NotebookPen size={18} aria-hidden /> Caderno
            </button>
            {/* The site has its own root layout, so this is a full page load. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="btn btn-quiet btn-icon" aria-label="Página inicial">
              <House size={20} />
            </a>
          </div>
        </header>
        <div className="cork">
          <ol>
            {CHAPTERS.map((chapter) => (
              <li key={chapter.number}>
                <Photo chapter={chapter} save={save} />
              </li>
            ))}
          </ol>
          <Thread cols={4} to={save.chapter} />
          <Thread cols={2} to={save.chapter} />
        </div>
      </main>
      <Notebook open={notebook} onClose={() => setNotebook(false)} save={save} />
    </div>
  );
}

export function Board() {
  const save = useSave();
  const router = useRouter();
  const [signed, setSigned] = useState(false);
  // Next keeps this page alive behind the chapter; the letter must not be there on the way back.
  useLayoutEffect(() => () => setSigned(false), []);

  if (!save) return <div className="wall" aria-busy />;
  if (save.name && !signed) return <Wall save={save} />;
  return (
    <main>
      <Enlist
        signed={signed}
        onSign={(who) => {
          setSigned(true);
          updateSave(() => who);
          setTimeout(() => router.push("/capitulo/1"), 1200);
        }}
      />
    </main>
  );
}
