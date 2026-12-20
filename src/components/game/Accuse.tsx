"use client";

import { useState } from "react";
import { Gavel, Plus } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { Backdrop } from "@/components/scene/Backdrop";
import { playSfx } from "@/lib/audio/sfx";
import { CAST, type CastId } from "@/lib/campaign/cast";
import { cluesUpTo, type Save } from "@/lib/campaign/progress";
import type { AccuseStep } from "@/lib/campaign/types";
import { useBout } from "./Confront";
import { Evidence } from "./Evidence";
import { Reward } from "./Reward";
import { Scene } from "./Scene";
import { Dialog } from "./ui";
import "./finale.css";

/** One name and three papers. The prosecutor says how many stand, never which. */
export function Accuse({
  step,
  chapter,
  save,
  onSolve,
  onEnd,
}: {
  step: AccuseStep;
  chapter: number;
  save: Save;
  onSolve: () => void;
  onEnd: () => void;
}) {
  const [phase, setPhase] = useState<"intro" | "table" | "outro">("intro");
  const [suspect, setSuspect] = useState<CastId | null>(null);
  const [papers, setPapers] = useState<(string | null)[]>(() => step.slots.map(() => null));
  const [slot, setSlot] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<{ named: boolean; held: number; key: number } | null>(null);
  const [gain, setGain] = useState<number | null>(null);
  const { misses, miss, win } = useBout(step.id, save);
  const clues = cluesUpTo(save, chapter);

  if (phase !== "table") {
    return (
      <Scene
        key={phase}
        id={`${step.id}.${phase}`}
        script={step[phase]}
        start="porao"
        save={save}
        onEnd={() => (phase === "intro" ? setPhase("table") : onEnd())}
      />
    );
  }

  const ready = suspect && papers.every(Boolean);
  const accuse = () => {
    const held = step.slots.filter((s, i) => s.proofs.includes(papers[i]!)).length;
    const named = suspect === step.culprit;
    if (named && held === step.slots.length) {
      setVerdict(null);
      setGain(win());
      onSolve();
    } else {
      miss();
      setVerdict({ named, held, key: (verdict?.key ?? 0) + 1 });
      playSfx("confrontMiss", { enabled: save.sfx });
    }
  };

  return (
    <div className="accuse">
      <Backdrop place="porao" still />
      <div className="accuse-shade" />
      <header className="accuse-head">
        <h1 className="headline text-5xl lg:text-7xl">Quem é o Barão do Cais?</h1>
        <p className="mt-3 text-lg leading-7 text-muted">Um nome e três provas. O promotor só assina se as três ficarem de pé.</p>
      </header>

      <fieldset className="accuse-suspects">
        <legend className="sr-only">Suspeitos</legend>
        {step.suspects.map((who, i) => (
          <button
            key={who}
            type="button"
            className="suspect rise"
            style={{ "--i": i } as React.CSSProperties}
            aria-pressed={suspect === who}
            onClick={() => setSuspect(who)}
          >
            <span className="suspect-photo">
              <Character who={who} mood={suspect === who ? "surpreso" : "neutro"} />
            </span>
            <strong>{CAST[who].name}</strong>
          </button>
        ))}
      </fieldset>

      <ol className="accuse-slots">
        {step.slots.map((s, i) => {
          const clue = clues.find((c) => c.id === papers[i])?.clue;
          return (
            <li key={s.label}>
              <button type="button" className="slot" data-filled={!!clue} onClick={() => setSlot(i)}>
                <strong className="text-lg">{s.label}</strong>
                <span>{s.question}</span>
                {clue ? (
                  <span key={clue.title} className="slot-paper paper">
                    {clue.title}
                  </span>
                ) : (
                  <span className="slot-empty">
                    <Plus size={18} aria-hidden /> Escolher a prova
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <footer className="accuse-foot">
        <p key={verdict?.key} role="status" className={verdict ? "shake text-red-ink" : undefined}>
          {verdict &&
            `${verdict.named ? "O nome convence o promotor." : "O promotor não compra esse nome."} Das três provas, ${
              ["nenhuma se sustenta", "uma se sustenta", "duas se sustentam", "todas se sustentam"][verdict.held]
            }.`}
        </p>
        <button type="button" className="btn btn-amber" disabled={!ready} onClick={accuse}>
          <Gavel size={18} aria-hidden /> {suspect ? `Acusar ${CAST[suspect].name}` : "Acusar"}
        </button>
      </footer>

      <Dialog open={slot !== null} onClose={() => setSlot(null)} label="Escolher a prova" className="w-[min(880px,calc(100vw-24px))]">
        {slot !== null && (
          <div className="flex max-h-[82dvh] flex-col rounded-xl border border-line bg-panel p-4 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-xl font-semibold leading-7">{step.slots[slot].question}</h2>
              <button type="button" className="btn btn-line flex-none" onClick={() => setSlot(null)}>
                Fechar
              </button>
            </div>
            <Evidence
              clues={clues}
              selected={papers[slot]}
              onSelect={(id) => {
                setPapers(papers.with(slot, id));
                setSlot(null);
              }}
            />
          </div>
        )}
      </Dialog>

      <Reward
        open={gain !== null}
        stamp="Mandado assinado"
        title={`${CAST[step.culprit].name}, o Barão do Cais`}
        text={`${misses === 0 ? "De primeira. " : ""}O promotor leu as três provas duas vezes e pediu a caneta.`}
        gain={gain ?? 0}
        save={save}
        onEnd={() => {
          setGain(null);
          setPhase("outro");
        }}
      />
    </div>
  );
}
