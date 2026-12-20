"use client";

import { useEffect, useEffectEvent } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Backdrop } from "@/components/scene/Backdrop";
import { playSfx } from "@/lib/audio/sfx";
import { CHAPTERS } from "@/lib/campaign/chapters";
import { chapterStars, type Save } from "@/lib/campaign/progress";
import type { Chapter } from "@/lib/campaign/types";
import { Newspaper } from "./Newspaper";
import { RankMeter } from "./Reward";
import { Stars } from "./ui";
import "./report.css";

/** The morning after: the front page, the marks and the way to the next chapter. */
export function ChapterReport({
  chapter,
  save,
  onReplay,
  onDecide,
}: {
  chapter: Chapter;
  save: Save;
  onReplay: () => void;
  /** Goes back to the last decision; only the final chapter has one. */
  onDecide?: () => void;
}) {
  const next = CHAPTERS.find((c) => c.number === chapter.number + 1);
  const { earned, total } = chapterStars(save, chapter.number);
  const last = chapter.steps.at(-1);
  const ending = last?.kind === "ending" ? last.endings.find((e) => e.id === save.ending) : undefined;

  const announce = useEffectEvent(() => playSfx("chapterDone", { enabled: save.sfx }));
  useEffect(() => {
    announce();
  }, []);

  return (
    <div className="report">
      <Backdrop place="rua" />
      <div className="report-shade" />
      <Newspaper headline={ending?.headline ?? chapter.headline} place={ending ? "doca" : chapter.place} />
      <section className="report-side rise" style={{ "--i": 9 } as React.CSSProperties}>
        <p className="text-lg text-muted">Fim do capítulo {chapter.number}</p>
        <h1 className="headline mt-1 text-5xl lg:text-6xl">{next ? chapter.title : "Caso encerrado"}</h1>
        <p className="mt-5 flex flex-wrap items-center gap-3 text-lg">
          <Stars earned={earned} total={total} size={22} />
          <span>
            {earned} de {total}
          </span>
        </p>
        <div className="mt-5 max-w-[440px] text-muted">
          <RankMeter save={save} />
        </div>
        {next && (
          <p className="mt-6 max-w-[46ch] border-l-3 border-amber pl-4 text-lg leading-7">
            <strong className="block">A seguir: {next.title}</strong>
            {next.teaser}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {next ? (
            <Link prefetch href={`/capitulo/${next.number}`} className="btn btn-amber">
              Abrir o capítulo {next.number} <ArrowRight size={18} aria-hidden />
            </Link>
          ) : (
            onDecide && (
              <button type="button" className="btn btn-amber" onClick={onDecide}>
                Rever a decisão final
              </button>
            )
          )}
          <Link href="/quadro" className="btn btn-line">
            Voltar ao quadro
          </Link>
          <button type="button" className="btn btn-quiet" onClick={onReplay}>
            <RotateCcw size={18} aria-hidden /> Jogar de novo
          </button>
        </div>
      </section>
    </div>
  );
}
