"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Sparkles,
  Play,
  Trash2,
  FolderOpen,
  AlertCircle,
  Loader2,
  Search,
} from "lucide-react";
import type { DetectiveCase } from "@/lib/ai/case-schema";
import { PILOT_CASE_ID } from "@/lib/cases/pilot-case";
import {
  deleteSavedCase,
  getProgress,
  listSavedCases,
  saveCase,
  type CaseProgress,
} from "@/lib/cases/storage";
import { NoirBadge } from "@/components/noir/NoirBadge";

const THEMES = [
  { id: "aleatorio", label: "Surpresa Noir" },
  { id: "joia", label: "Roubo de Joia" },
  { id: "mansao", label: "Mistério na Mansão" },
  { id: "corporativo", label: "Chantagem Corporativa" },
  { id: "arte", label: "Obra de Arte" },
];

const LOADING_MESSAGES = [
  "Coletando boletins de ocorrência...",
  "Interrogando testemunhas na 4ª Delegacia...",
  "Cruzando registros de acesso e finanças...",
  "Validando provas no banco de dados SQLite...",
];

export default function HomePage() {
  const router = useRouter();
  const [selectedTheme, setSelectedTheme] = useState("joia");
  const [generating, setGenerating] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cases, setCases] = useState<DetectiveCase[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, CaseProgress>>({});

  const refreshCases = () => {
    const saved = listSavedCases();
    setCases(saved);
    const map: Record<string, CaseProgress> = {};
    for (const c of saved) {
      map[c.id] = getProgress(c.id);
    }
    setProgressMap(map);
  };

  useEffect(() => {
    refreshCases();
  }, []);

  useEffect(() => {
    if (!generating) return;
    const interval = setInterval(() => {
      setLoadingIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [generating]);

  const handleGenerateCase = async () => {
    setGenerating(true);
    setErrorMsg(null);
    setLoadingIdx(0);

    try {
      const res = await fetch("/api/cases/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: selectedTheme }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.message || "Erro ao gerar novo caso.");
        setGenerating(false);
        return;
      }

      const newCase: DetectiveCase = data.caseData;
      saveCase(newCase);
      router.push(`/case/${newCase.id}`);
    } catch {
      setErrorMsg("Falha de conexão com o servidor ao gerar o caso.");
      setGenerating(false);
    }
  };

  const handleDeleteCase = (id: string) => {
    deleteSavedCase(id);
    refreshCases();
  };

  return (
    <main className="noir-grain min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-10">
        {/* Cinematic Noir Hero Banner */}
        <header className="relative overflow-hidden rounded-xl border border-noir-border bg-noir-dossier shadow-2xl">
          <div className="relative h-64 w-full sm:h-80">
            <img
              src="/images/hero-detective.png"
              alt="Detetive SQL na noite chuvosa de Cidade Cinzenta"
              className="h-full w-full object-cover object-center"
            />
            <div className="noir-rain pointer-events-none absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-noir-bg via-noir-bg/65 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-noir-bg/90 via-noir-bg/40 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <NoirBadge variant="crimson">4ª Delegacia — Confidencial</NoirBadge>
                <NoirBadge variant="amber">SQLite + IA</NoirBadge>
              </div>
              <h1 className="font-typewriter text-4xl tracking-tight text-noir-ink drop-shadow-lg sm:text-5xl">
                DETETIVE <span className="text-noir-amber">SQL</span>
              </h1>
              <p className="mt-2 max-w-2xl font-dossier text-sm leading-relaxed text-noir-ink/85 sm:text-base">
                Na Cidade Cinzenta, as testemunhas mentem. Os bancos de dados, não.
                Investigue crimes em 4 capítulos progressivos — do{" "}
                <code className="text-noir-amber">SELECT</code> básico até{" "}
                <code className="text-noir-amber">JOINs</code> e subqueries.
              </p>
            </div>
          </div>
        </header>

        {/* Primary Actions */}
        <section className="grid gap-6 md:grid-cols-2">
          {/* AI Case Generator */}
          <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-noir-amber/40 bg-noir-dossier shadow-xl">
            <div>
              <div className="relative h-28 w-full overflow-hidden border-b border-noir-border">
                <img
                  src="/images/scene-office-bar.png"
                  alt="Escritório do detetive"
                  className="h-full w-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir-dossier via-noir-dossier/40 to-transparent" />
              </div>
              <div className="p-6 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-noir-amber" />
                  <h2 className="font-typewriter text-xl text-noir-ink">
                    Novo Caso com IA
                  </h2>
                </div>
                <NoirBadge variant="amber">OpenRouter</NoirBadge>
              </div>
              <p className="font-dossier text-sm leading-relaxed text-noir-muted">
                Gere um mistério inédito com 4 capítulos, suspeitos, depoimentos,
                logs de acesso e transações financeiras validadas em SQLite.
              </p>

              <div className="mt-4">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-noir-muted">
                  Escolha o tema do inquérito:
                </p>
                <div className="flex flex-wrap gap-2">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={generating}
                      onClick={() => setSelectedTheme(t.id)}
                      className={`rounded border px-2.5 py-1 font-mono text-xs transition ${
                        selectedTheme === t.id
                          ? "border-noir-amber bg-noir-amber/15 text-noir-amber"
                          : "border-noir-border bg-noir-surface text-noir-muted hover:border-noir-muted hover:text-noir-ink"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <div className="mt-4 flex items-start gap-2 rounded border border-noir-crimson/60 bg-noir-crimson/10 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <p className="font-dossier leading-relaxed">{errorMsg}</p>
                </div>
              )}
            </div>
            </div>

            <div className="px-6 pb-6">
            <button
              type="button"
              onClick={handleGenerateCase}
              disabled={generating}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-noir-amber px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-noir-bg transition hover:bg-amber-400 disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {LOADING_MESSAGES[loadingIdx]}
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Abrir Novo Inquérito
                </>
              )}
            </button>
            </div>
          </div>

          {/* Pilot Case */}
          <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-noir-border bg-noir-dossier shadow-xl">
            <div>
              <div className="relative h-28 w-full overflow-hidden border-b border-noir-border">
                <img
                  src="/images/scene-crime-alley.png"
                  alt="Cena do crime"
                  className="h-full w-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir-dossier via-noir-dossier/40 to-transparent" />
              </div>
              <div className="p-6 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-noir-amber" />
                  <h2 className="font-typewriter text-xl text-noir-ink">
                    Caso Piloto (Offline)
                  </h2>
                </div>
                <NoirBadge variant="emerald">Pronto para Jogar</NoirBadge>
              </div>
              <h3 className="font-dossier text-base font-bold text-amber-200">
                O Roubo do Diamante Escarlate
              </h3>
              <p className="mt-2 font-dossier text-sm leading-relaxed text-noir-muted">
                Cidade Cinzenta, 1954. Durante um apagão de 12 minutos na Galeria
                Lumière, o Diamante Escarlate sumiu do cofre sem sinais de
                arrombamento. Comece por aqui para dominar os 4 níveis de SQL.
              </p>
            </div>
            </div>

            <div className="px-6 pb-6">
            <Link
              href={`/case/${PILOT_CASE_ID}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded border border-noir-amber/60 bg-noir-surface px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-noir-amber transition hover:bg-noir-amber hover:text-noir-bg"
            >
              <Play className="h-4 w-4 fill-current" />
              Investigar Caso Piloto
            </Link>
            </div>
          </div>
        </section>

        {/* Case Archive */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-noir-border pb-2">
            <FolderOpen className="h-4 w-4 text-noir-amber" />
            <h2 className="font-typewriter text-lg text-noir-ink">
              Arquivo de Casos
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {cases.map((c) => {
              const prog = progressMap[c.id];
              const isSolved = prog?.solved;
              const cap = prog?.currentChapter ?? 1;
              return (
                <div
                  key={c.id}
                  className="flex flex-col justify-between rounded-lg border border-noir-border bg-noir-surface/80 p-4 transition hover:border-noir-amber/40"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <NoirBadge variant={isSolved ? "emerald" : "amber"}>
                        {isSolved ? "ENCERRADO" : `CAP. ${cap}/4`}
                      </NoirBadge>
                      <span className="font-mono text-[11px] text-noir-muted">
                        {c.theme}
                      </span>
                    </div>
                    <h3 className="font-typewriter text-base text-noir-ink">
                      {c.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 font-dossier text-xs text-noir-muted">
                      {c.setting.synopsis}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-noir-border/60 pt-3">
                    <Link
                      href={`/case/${c.id}`}
                      className="font-mono text-xs font-semibold text-noir-amber hover:underline"
                    >
                      {isSolved ? "Rever Caso →" : "Continuar Investigação →"}
                    </Link>

                    {c.id !== PILOT_CASE_ID && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCase(c.id)}
                        className="rounded p-1 text-noir-muted transition hover:bg-noir-crimson/20 hover:text-red-300"
                        title="Excluir caso"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
