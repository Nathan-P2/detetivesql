"use client";

import React from "react";
import Link from "next/link";
import { Award, ArrowLeft, RotateCcw } from "lucide-react";
import { NoirBadge } from "./NoirBadge";
import { NarratorPlayer } from "./NarratorPlayer";

interface EpilogueModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  epilogue: string;
  queriesRun: number;
  hintsUsed: number;
  onReplay: () => void;
}

export function EpilogueModal({
  open,
  onClose,
  title,
  epilogue,
  queriesRun,
  hintsUsed,
  onReplay,
}: EpilogueModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-noir-amber/40 bg-noir-dossier shadow-2xl">
        <div className="relative h-36 w-full overflow-hidden border-b border-noir-border">
          <img
            src="/images/scene-office-bar.png"
            alt="Escritório do detetive"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-noir-dossier via-noir-dossier/40 to-transparent" />
          <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
            <NoirBadge variant="emerald">CASO ENCERRADO</NoirBadge>
            <button
              onClick={onClose}
              className="rounded bg-black/60 px-2 py-1 font-mono text-xs text-noir-muted hover:text-noir-ink"
            >
              Fechar [X]
            </button>
          </div>
        </div>

        <div className="p-7 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-full border border-noir-amber/40 bg-noir-amber/10 p-2.5">
            <Award className="h-6 w-6 text-noir-amber" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-noir-muted">
              Relatório Final da 4ª Delegacia
            </p>
            <h2 className="font-typewriter text-2xl text-noir-ink">{title}</h2>
          </div>
        </div>

        <div className="my-4 space-y-3 rounded border border-noir-border bg-noir-bg/80 p-4">
          <NarratorPlayer text={epilogue} />
          <p className="font-dossier text-sm leading-relaxed text-noir-ink/95">
            {epilogue}
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded border border-noir-border bg-noir-surface p-3 text-center">
            <p className="font-mono text-[11px] uppercase text-noir-muted">
              Consultas SQL
            </p>
            <p className="mt-1 font-typewriter text-2xl text-noir-amber">
              {queriesRun}
            </p>
          </div>
          <div className="rounded border border-noir-border bg-noir-surface p-3 text-center">
            <p className="font-mono text-[11px] uppercase text-noir-muted">
              Dicas Usadas
            </p>
            <p className="mt-1 font-typewriter text-2xl text-noir-amber">
              {hintsUsed}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={onReplay}
            className="inline-flex items-center gap-2 rounded border border-noir-border bg-noir-surface px-4 py-2 font-mono text-xs text-noir-ink transition hover:border-noir-amber/50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Jogar Novamente
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded bg-noir-amber px-4 py-2 font-mono text-xs font-semibold text-noir-bg transition hover:bg-amber-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao Escritório
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
}
