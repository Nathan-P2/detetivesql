"use client";

import { useState, type CSSProperties } from "react";
import { Gavel } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { Backdrop } from "@/components/scene/Backdrop";
import { SCENERY } from "@/components/scene/places";
import { playSfx } from "@/lib/audio/sfx";
import { CAST } from "@/lib/campaign/cast";
import { cluesUpTo, confrontXp, type Save } from "@/lib/campaign/progress";
import { updateSave } from "@/lib/campaign/store";
import type { ConfrontStep, MissionStep } from "@/lib/campaign/types";
import { Evidence } from "./Evidence";
import { Reward } from "./Reward";
import { Scene } from "./Scene";
import "./confront.css";

/** Misses and best finish of a confrontation, kept in the save. */
export function useBout(id: string, save: Save) {
  const { misses, best } = save.confronts[id] ?? { misses: 0, best: null };
  const write = (log: { misses: number; best: number | null }) =>
    updateSave((s) => ({ confronts: { ...s.confronts, [id]: log } }));
  return {
    misses,
    miss: () => write({ misses: misses + 1, best }),
    /** Returns the points that this finish added. */
    win: () => {
      const now = Math.min(misses, best ?? Infinity);
      write({ misses, best: now });
      return confrontXp(id, now) - (best === null ? 0 : confrontXp(id, best));
    },
  };
}

/** Half of the papers that do not fit leave the table, always the same half. */
const thinOut = (clues: MissionStep[], proofs: string[]) =>
  clues.filter((clue, i) => proofs.includes(clue.id) || i % 2 === 0);

function Statement({
  step,
  index,
  clues,
  sfx,
  onMiss,
  onBreak,
}: {
  step: ConfrontStep;
  index: number;
  clues: MissionStep[];
  sfx: boolean;
  onMiss: () => void;
  onBreak: () => void;
}) {
  const lie = step.lies[index];
  const person = CAST[step.who];
  const [selected, setSelected] = useState<string | null>(null);
  const [spent, setSpent] = useState<ReadonlySet<string>>(new Set());
  const [broken, setBroken] = useState(false);
  const deflected = spent.size > 0;

  const present = () => {
    if (!selected || broken) return;
    if (lie.proofs.includes(selected)) {
      playSfx("lieBroken", { enabled: sfx });
      setBroken(true);
      return;
    }
    playSfx("confrontMiss", { enabled: sfx });
    setSpent(new Set(spent).add(selected));
    setSelected(null);
    onMiss();
  };

  return (
    <div className="duel" data-broken={broken} style={{ "--luz": SCENERY[step.place].light } as CSSProperties}>
      <Backdrop place={step.place} />

      <div className="duel-suspect">
        <div key={spent.size} className={broken ? "shake" : undefined}>
          <Character who={step.who} mood={broken ? "medo" : deflected ? "feliz" : lie.mood} speaking={false} />
        </div>
      </div>

      <div className="duel-nerve">
        <p>Versões de {person.short}</p>
        <ol aria-label={`${step.lies.length - index} versões ainda de pé`}>
          {step.lies.map((_, i) => (
            <li key={i} data-down={i < index || (i === index && broken)} />
          ))}
        </ol>
      </div>

      <section className="duel-statement" aria-live="polite">
        <p className="talk-name">
          <strong>{person.name}</strong>
          <span>{person.role}</span>
        </p>
        <p className="duel-lie">{lie.text}</p>
        {deflected && (
          <p key={spent.size} className={`duel-deflect rise ${broken ? "invisible" : ""}`}>
            {lie.deflect}
          </p>
        )}
      </section>

      <section className="duel-folder" aria-label="Provas">
        <header>
          <h2 className="headline text-3xl">Qual prova derruba isso?</h2>
          <button type="button" className="btn btn-amber" disabled={!selected || broken} onClick={present}>
            <Gavel size={18} aria-hidden /> Apresentar
          </button>
        </header>
        <Evidence clues={clues} selected={selected} spent={spent} onSelect={setSelected} />
      </section>

      {broken && (
        <p className="duel-break" role="status" onAnimationEnd={(event) => event.animationName === "duel-break" && onBreak()}>
          <span className="stamp">Mentira!</span>
        </p>
      )}
    </div>
  );
}

export function Confront({
  step,
  chapter,
  save,
  onSolve,
  onEnd,
}: {
  step: ConfrontStep;
  chapter: number;
  save: Save;
  onSolve: () => void;
  onEnd: () => void;
}) {
  /** Opening scene, then each statement followed by its collapse, then the closing scene. */
  const [at, setAt] = useState(0);
  const [gain, setGain] = useState<number | null>(null);
  const last = step.lies.length * 2 + 1;
  const lie = Math.floor((at - 1) / 2);
  const { misses, miss, win } = useBout(step.id, save);
  const clues = cluesUpTo(save, chapter);

  if (at > 0 && at < last && at % 2 === 1) {
    const { proofs } = step.lies[lie];
    return (
      <Statement
        key={at}
        step={step}
        index={lie}
        clues={save.perks.includes("labia") ? thinOut(clues, proofs) : clues}
        sfx={save.sfx}
        onMiss={miss}
        onBreak={() => setAt(at + 1)}
      />
    );
  }

  const script = at === 0 ? step.intro : at === last ? step.outro : step.lies[lie].broken;
  const next = () => {
    if (at === last) onEnd();
    else if (at === last - 1) {
      setGain(win());
      onSolve();
    } else setAt(at + 1);
  };
  return (
    <>
      <Scene key={at} id={`${step.id}.${at}`} script={script} start={step.place} save={save} onEnd={next} />
      <Reward
        open={gain !== null}
        stamp="Versão derrubada"
        title={`${CAST[step.who].name} não tem mais história`}
        text={
          misses === 0
            ? "Nenhuma prova desperdiçada. Na mesa, isso assusta mais do que grito."
            : `${misses === 1 ? "Uma prova voltou" : `${misses} provas voltaram`} para a pasta no caminho. A última ficou.`
        }
        gain={gain ?? 0}
        save={save}
        onEnd={() => {
          setGain(null);
          setAt(last);
        }}
      />
    </>
  );
}
