"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Database } from "sql.js";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  HelpCircle,
  History,
  Lightbulb,
  Loader2,
  NotebookPen,
  RotateCcw,
  Send,
  Table2,
} from "lucide-react";
import type { DetectiveCase } from "@/lib/ai/case-schema";
import { getCaseById, getProgress, resetCaseProgress, saveProgress, type CaseProgress } from "@/lib/cases/storage";
import {
  checkResultContainsClue,
  createBrowserDatabase,
  executeReadOnlyQuery,
  isAnswerCorrect,
  type QueryResult,
} from "@/lib/sql/engine";
import { NoirBadge } from "@/components/noir/NoirBadge";
import { CheatSheetModal } from "@/components/noir/CheatSheetModal";
import { EpilogueModal } from "@/components/noir/EpilogueModal";
import { NarratorPlayer } from "@/components/noir/NarratorPlayer";
import { ResultTable } from "@/components/sql/ResultTable";
import { SchemaExplorer } from "@/components/sql/SchemaExplorer";

const SqlEditor = dynamic(
  () => import("@/components/sql/SqlEditor").then((m) => m.SqlEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[220px] items-center justify-center rounded-lg border border-noir-border bg-noir-surface font-mono text-xs text-noir-muted">
        Carregando terminal SQL...
      </div>
    ),
  }
);

type LeftTab = "dossier" | "schema" | "notes";

function CaseInvestigationContent() {
  const params = useParams<{ id: string }>();
  const caseId = params?.id ?? "";

  const [caseData, setCaseData] = useState<DetectiveCase | null>(null);
  const [progress, setProgress] = useState<CaseProgress | null>(null);
  const [activeChapterNum, setActiveChapterNum] = useState<1 | 2 | 3 | 4>(1);
  const [leftTab, setLeftTab] = useState<LeftTab>("dossier");

  const dbRef = useRef<Database | null>(null);
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [sqlInput, setSqlInput] = useState("");
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [clueDetected, setClueDetected] = useState(false);

  const [answerInput, setAnswerInput] = useState("");
  const [answerFeedback, setAnswerFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);

  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [epilogueOpen, setEpilogueOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    const found = getCaseById(caseId);
    if (!found) {
      setDbError("Caso não encontrado no arquivo da delegacia.");
      return;
    }
    setCaseData(found);
    const prog = getProgress(found.id);
    setProgress(prog);
    setActiveChapterNum(prog.currentChapter);

    let cancelled = false;
    (async () => {
      try {
        const db = await createBrowserDatabase(found.dataset);
        if (cancelled) {
          db.close();
          return;
        }
        dbRef.current = db;
        setDbReady(true);
      } catch (err) {
        if (!cancelled) {
          setDbError(
            `Erro ao inicializar banco SQLite: ${
              err instanceof Error ? err.message : String(err)
            }`
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      if (dbRef.current) {
        dbRef.current.close();
        dbRef.current = null;
      }
    };
  }, [caseId]);

  if (dbError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <p className="font-typewriter text-xl text-red-300">{dbError}</p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-2 rounded bg-noir-amber px-4 py-2 font-mono text-xs font-semibold text-noir-bg"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Escritório
        </Link>
      </main>
    );
  }

  if (!caseData || !progress || !dbReady) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="h-7 w-7 animate-spin text-noir-amber" />
        <p className="font-dossier text-sm text-noir-muted">
          Abrindo arquivos confidenciais e montando banco SQLite...
        </p>
      </main>
    );
  }

  const chapter =
    caseData.chapters.find((c) => c.number === activeChapterNum) ??
    caseData.chapters[0];
  const isChapterCompleted = progress.completedChapters.includes(chapter.number);

  const runQuery = (customSql?: string) => {
    if (!dbRef.current) return;
    const sqlToRun = customSql ?? sqlInput;
    const res = executeReadOnlyQuery(dbRef.current, sqlToRun);
    setQueryResult(res);

    const hasClue = checkResultContainsClue(res, chapter.keyMatchValues);
    setClueDetected(hasClue);

    const updated: CaseProgress = {
      ...progress,
      queriesRun: progress.queriesRun + 1,
      queryHistory: [
        {
          sql: sqlToRun.trim(),
          timestamp: new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          rowCount: res.error ? -1 : res.rowCount,
        },
        ...progress.queryHistory,
      ].slice(0, 25),
    };
    setProgress(updated);
    saveProgress(updated);
  };

  const handleInsertText = (text: string) => {
    setSqlInput((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed} ${text}` : text;
    });
  };

  const handlePreviewTable = (tableName: string) => {
    const previewSql = `SELECT * FROM ${tableName} LIMIT 5;`;
    setSqlInput(previewSql);
    runQuery(previewSql);
  };

  const handleRevealHint = () => {
    if (revealedHints >= 3) return;
    setRevealedHints((prev) => prev + 1);
    const updated: CaseProgress = {
      ...progress,
      hintsUsed: progress.hintsUsed + 1,
    };
    setProgress(updated);
    saveProgress(updated);
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim()) return;

    if (isAnswerCorrect(answerInput, chapter.acceptedAnswers)) {
      const completedSet = Array.from(
        new Set([...progress.completedChapters, chapter.number])
      );
      const isFinal = chapter.number === 4;
      const nextChapter = isFinal
        ? 4
        : ((chapter.number + 1) as 1 | 2 | 3 | 4);

      const updated: CaseProgress = {
        ...progress,
        completedChapters: completedSet,
        currentChapter: nextChapter,
        solved: progress.solved || isFinal,
        completedAt: isFinal ? new Date().toISOString() : progress.completedAt,
      };
      setProgress(updated);
      saveProgress(updated);
      setAnswerFeedback({ type: "success", text: chapter.successMessage });

      if (isFinal) {
        setEpilogueOpen(true);
      }
    } else {
      setAnswerFeedback({
        type: "error",
        text: "Essa informação não bate com os registros da delegacia. Revise sua consulta SQL ou peça uma dica.",
      });
    }
  };

  const handleGoToChapter = (num: 1 | 2 | 3 | 4) => {
    const maxUnlocked = Math.max(progress.currentChapter, ...progress.completedChapters, 1);
    if (num <= maxUnlocked) {
      setActiveChapterNum(num);
      setAnswerInput("");
      setAnswerFeedback(null);
      setRevealedHints(0);
      setClueDetected(false);
    }
  };

  const handleReplay = () => {
    const fresh = resetCaseProgress(caseData.id);
    setProgress(fresh);
    setActiveChapterNum(1);
    setAnswerInput("");
    setAnswerFeedback(null);
    setRevealedHints(0);
    setQueryResult(null);
    setClueDetected(false);
    setEpilogueOpen(false);
  };

  const handleNotesChange = (notes: string) => {
    const updated: CaseProgress = { ...progress, notes };
    setProgress(updated);
    saveProgress(updated);
  };

  return (
    <div className="noir-grain flex min-h-screen flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-noir-border bg-noir-bg/95 px-4 py-3 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded border border-noir-border bg-noir-surface px-2.5 py-1.5 font-mono text-xs text-noir-muted transition hover:border-noir-amber/50 hover:text-noir-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Escritório
            </Link>
            <div>
              <h1 className="font-typewriter text-base text-noir-ink sm:text-lg">
                {caseData.title}
              </h1>
              <p className="font-mono text-[11px] text-noir-muted">
                {caseData.setting.city}, {caseData.setting.year} •{" "}
                {caseData.setting.crimeScene}
              </p>
            </div>
          </div>

          {/* 4-Chapter Stepper */}
          <nav className="flex items-center gap-1.5">
            {([1, 2, 3, 4] as const).map((num) => {
              const done = progress.completedChapters.includes(num);
              const active = activeChapterNum === num;
              const unlocked =
                num <=
                Math.max(progress.currentChapter, ...progress.completedChapters, 1);

              return (
                <button
                  key={num}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => handleGoToChapter(num)}
                  className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-mono text-xs transition ${
                    active
                      ? "border-noir-amber bg-noir-amber/15 text-noir-amber"
                      : done
                      ? "border-noir-emerald/50 bg-noir-emerald/10 text-emerald-300"
                      : unlocked
                      ? "border-noir-border bg-noir-surface text-noir-muted hover:text-noir-ink"
                      : "cursor-not-allowed border-noir-border/40 bg-noir-bg text-noir-muted/40"
                  }`}
                >
                  {done && <CheckCircle2 className="h-3 w-3" />}
                  Cap. {num}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCheatSheetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded border border-noir-border bg-noir-surface px-3 py-1.5 font-mono text-xs text-noir-ink transition hover:border-noir-amber/50"
            >
              <BookOpen className="h-3.5 w-3.5 text-noir-amber" />
              Manual SQL
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded border border-noir-border bg-noir-surface px-2.5 py-1.5 font-mono text-xs text-noir-muted transition hover:border-noir-crimson/60 hover:text-red-300"
              title="Reiniciar caso"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 gap-5 p-4 lg:grid-cols-12 lg:p-6">
        {/* Left Column: Dossiê */}
        <section className="flex flex-col overflow-hidden rounded-lg border border-noir-border bg-noir-dossier lg:col-span-5">
          {/* Tabs */}
          <div className="flex border-b border-noir-border bg-noir-surface">
            <button
              type="button"
              onClick={() => setLeftTab("dossier")}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 font-mono text-xs uppercase tracking-wider transition ${
                leftTab === "dossier"
                  ? "border-b-2 border-noir-amber bg-noir-dossier text-noir-amber"
                  : "text-noir-muted hover:text-noir-ink"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Dossiê
            </button>
            <button
              type="button"
              onClick={() => setLeftTab("schema")}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 font-mono text-xs uppercase tracking-wider transition ${
                leftTab === "schema"
                  ? "border-b-2 border-noir-amber bg-noir-dossier text-noir-amber"
                  : "text-noir-muted hover:text-noir-ink"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Tabelas
            </button>
            <button
              type="button"
              onClick={() => setLeftTab("notes")}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 font-mono text-xs uppercase tracking-wider transition ${
                leftTab === "notes"
                  ? "border-b-2 border-noir-amber bg-noir-dossier text-noir-amber"
                  : "text-noir-muted hover:text-noir-ink"
              }`}
            >
              <NotebookPen className="h-3.5 w-3.5" />
              Anotações
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {leftTab === "dossier" && (
              <>
                {/* Chapter Scene Banner */}
                <div className="relative overflow-hidden rounded-lg border border-noir-border bg-noir-bg shadow-lg">
                  <div className="relative h-36 w-full">
                    <img
                      src={
                        chapter.number <= 2
                          ? "/images/scene-crime-alley.png"
                          : "/images/scene-office-bar.png"
                      }
                      alt={chapter.title}
                      className="h-full w-full object-cover object-center opacity-80"
                    />
                    <div className="noir-rain pointer-events-none absolute inset-0" />
                    <div className="absolute inset-0 bg-gradient-to-t from-noir-dossier via-noir-dossier/60 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <NoirBadge variant="amber">
                          Capítulo {chapter.number} de 4
                        </NoirBadge>
                        <NoirBadge variant="muted">{chapter.difficulty}</NoirBadge>
                        {isChapterCompleted && (
                          <NoirBadge variant="emerald">Resolvido</NoirBadge>
                        )}
                      </div>
                      <h2 className="font-typewriter text-xl text-noir-ink drop-shadow">
                        {chapter.title}
                      </h2>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 border-t border-noir-border/70 bg-noir-surface/90 px-3.5 py-2">
                    {chapter.sqlConcepts.map((concept) => (
                      <span
                        key={concept}
                        className="rounded bg-noir-bg px-2 py-0.5 font-mono text-[10px] text-amber-200/85"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Noir Game Dialogue Box */}
                <div className="noir-dialogue-box overflow-hidden rounded-lg border border-noir-amber/35 bg-noir-surface/90">
                  <div className="flex items-center justify-between border-b border-noir-border bg-noir-bg/90 px-3 py-1.5">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-noir-amber">
                      Detetive • Capítulo {chapter.number}
                    </span>
                  </div>
                  <div className="flex flex-col gap-3 p-3.5 sm:flex-row">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded border border-noir-amber/40 bg-noir-bg shadow-md">
                      <img
                        src="/images/detective-portrait.png"
                        alt="Detetive"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-2.5">
                      {chapter.number === 1 && (
                        <p className="border-l-2 border-noir-amber/50 pl-2.5 font-dossier text-xs leading-relaxed text-noir-muted">
                          {caseData.setting.detectiveIntro}
                        </p>
                      )}
                      <p className="font-dossier text-sm leading-relaxed text-noir-ink/95">
                        {chapter.narrative}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-noir-border/70 bg-noir-bg/60 px-3.5 py-2">
                    <NarratorPlayer
                      text={`${
                        chapter.number === 1
                          ? `${caseData.setting.detectiveIntro} `
                          : ""
                      }${chapter.narrative} Objetivo: ${chapter.objective}`}
                      compact
                    />
                  </div>
                </div>

                <div className="rounded border border-noir-amber/30 bg-noir-amber/5 p-3.5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-noir-amber">
                    Objetivo da Investigação
                  </p>
                  <p className="mt-1 font-dossier text-sm text-noir-ink">
                    {chapter.objective}
                  </p>
                </div>

                {/* Progressive Hints */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-noir-muted">
                      <HelpCircle className="h-3.5 w-3.5 text-noir-amber" />
                      Dicas ({revealedHints}/3)
                    </span>
                    {revealedHints < 3 && (
                      <button
                        type="button"
                        onClick={handleRevealHint}
                        className="inline-flex items-center gap-1 rounded border border-noir-border bg-noir-surface px-2.5 py-1 font-mono text-[11px] text-noir-amber transition hover:border-noir-amber/50"
                      >
                        <Lightbulb className="h-3 w-3" />
                        Revelar Dica {revealedHints + 1}
                      </button>
                    )}
                  </div>

                  {revealedHints > 0 && (
                    <div className="space-y-2">
                      {chapter.hints.slice(0, revealedHints).map((hint, idx) => (
                        <div
                          key={idx}
                          className="rounded border border-noir-border bg-noir-bg/70 p-2.5 font-dossier text-xs text-amber-100/90"
                        >
                          <strong className="font-mono text-noir-amber">
                            Dica {idx + 1}:
                          </strong>{" "}
                          {hint}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hybrid Answer Submission */}
                <form
                  onSubmit={handleSubmitAnswer}
                  className="space-y-3 border-t border-noir-border pt-4"
                >
                  <label className="block font-dossier text-sm font-bold text-noir-ink">
                    {chapter.question}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      placeholder={chapter.answerPlaceholder}
                      className="flex-1 rounded border border-noir-border bg-noir-bg px-3 py-2 font-mono text-xs text-noir-ink placeholder:text-noir-muted/60 focus:border-noir-amber focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded bg-noir-amber px-4 py-2 font-mono text-xs font-semibold text-noir-bg transition hover:bg-amber-400"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Confirmar
                    </button>
                  </div>

                  {answerFeedback && (
                    <div
                      className={`rounded border p-3 font-dossier text-xs leading-relaxed ${
                        answerFeedback.type === "success"
                          ? "border-noir-emerald/60 bg-noir-emerald/15 text-emerald-200"
                          : "border-noir-crimson/60 bg-noir-crimson/15 text-red-200"
                      }`}
                    >
                      {answerFeedback.text}
                      {answerFeedback.type === "success" && chapter.number < 4 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleGoToChapter(
                              (chapter.number + 1) as 1 | 2 | 3 | 4
                            )
                          }
                          className="mt-2 flex items-center gap-1 font-mono text-xs font-semibold text-noir-amber hover:underline"
                        >
                          Avançar para o Capítulo {chapter.number + 1}
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </form>
              </>
            )}

            {leftTab === "schema" && (
              <SchemaExplorer
                onInsertText={handleInsertText}
                onPreviewTable={handlePreviewTable}
              />
            )}

            {leftTab === "notes" && (
              <div className="space-y-3">
                <p className="font-dossier text-xs text-noir-muted">
                  Bloco de notas do detetive (salvo automaticamente no navegador):
                </p>
                <textarea
                  value={progress.notes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  rows={12}
                  placeholder="Anote suspeitos, horários contraditórios e pistas encontradas..."
                  className="w-full rounded border border-noir-border bg-noir-bg p-3 font-dossier text-sm text-noir-ink placeholder:text-noir-muted/50 focus:border-noir-amber focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>

        {/* Right Column: SQL Terminal & Results */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          <SqlEditor
            value={sqlInput}
            onChange={setSqlInput}
            onRun={() => runQuery()}
          />

          <ResultTable
            result={queryResult}
            clueDetected={clueDetected}
            onSelectCellValue={(val) => setAnswerInput(val)}
          />

          {/* Query History */}
          {progress.queryHistory.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-noir-border bg-noir-surface">
              <button
                type="button"
                onClick={() => setHistoryOpen((prev) => !prev)}
                className="flex w-full items-center justify-between px-3.5 py-2 font-mono text-xs text-noir-muted hover:text-noir-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <History className="h-3.5 w-3.5 text-noir-amber" />
                  Histórico de Consultas ({progress.queryHistory.length})
                </span>
                <span>{historyOpen ? "Ocultar" : "Mostrar"}</span>
              </button>

              {historyOpen && (
                <div className="max-h-48 divide-y divide-noir-border/60 overflow-y-auto border-t border-noir-border">
                  {progress.queryHistory.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSqlInput(item.sql)}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition hover:bg-noir-dossier"
                    >
                      <code className="truncate font-mono text-[11px] text-amber-200/90">
                        {item.sql}
                      </code>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-noir-muted">
                        <Clock className="h-3 w-3" />
                        {item.timestamp}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <CheatSheetModal
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />

      <EpilogueModal
        open={epilogueOpen}
        onClose={() => setEpilogueOpen(false)}
        title={caseData.title}
        epilogue={caseData.epilogue}
        queriesRun={progress.queriesRun}
        hintsUsed={progress.hintsUsed}
        onReplay={handleReplay}
      />
    </div>
  );
}

export default function CaseInvestigationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6">
          <Loader2 className="h-7 w-7 animate-spin text-noir-amber" />
          <p className="font-dossier text-sm text-noir-muted">
            Carregando mesa de investigação...
          </p>
        </main>
      }
    >
      <CaseInvestigationContent />
    </Suspense>
  );
}
