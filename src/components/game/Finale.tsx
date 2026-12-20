"use client";

import { useState } from "react";
import { ArrowRight, Landmark, Newspaper as PaperIcon } from "lucide-react";
import { Backdrop } from "@/components/scene/Backdrop";
import { playSfx } from "@/lib/audio/sfx";
import type { Save } from "@/lib/campaign/progress";
import { updateSave } from "@/lib/campaign/store";
import type { EndingStep } from "@/lib/campaign/types";
import { Newspaper } from "./Newspaper";
import { Scene } from "./Scene";
import "./finale.css";

/** The last decision, the edition it prints and what came after. */
export function Finale({ step, save, onEnd }: { step: EndingStep; save: Save; onEnd: () => void }) {
  const [phase, setPhase] = useState<"intro" | "choice" | "paper" | "after" | "epilogue">("intro");
  const [picked, setPicked] = useState<string | null>(null);
  const ending = step.endings.find((e) => e.id === picked);

  if (phase === "choice") {
    return (
      <div className="verdict">
        <Backdrop place="porao" />
        <div className="accuse-shade" />
        <h1 className="headline max-w-[16ch] text-center text-5xl lg:text-7xl">A quem você entrega a verdade?</h1>
        <div className="verdict-options">
          {step.endings.map((e, i) => {
            const Icon = i === 0 ? PaperIcon : Landmark;
            return (
              <button
                key={e.id}
                type="button"
                className="verdict-option paper rise"
                style={{ "--i": i + 1 } as React.CSSProperties}
                onClick={() => {
                  playSfx("chapterDone", { enabled: save.sfx });
                  updateSave((s) => ({ ending: e.id, endings: [...new Set([...s.endings, e.id])] }));
                  setPicked(e.id);
                  setPhase("paper");
                }}
              >
                <Icon size={34} strokeWidth={1.5} aria-hidden />
                <strong className="headline font-sans text-3xl">{e.label}</strong>
                <span>{e.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === "paper" && ending) {
    return (
      <div className="verdict">
        <Backdrop place="rua" />
        <div className="accuse-shade" />
        <Newspaper headline={ending.headline} place="doca" />
        <button type="button" className="btn btn-amber" onClick={() => setPhase("after")}>
          Continuar <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    );
  }

  const script = phase === "intro" ? step.intro : phase === "after" && ending ? ending.script : step.epilogue;
  return (
    <Scene
      key={phase}
      id={`${step.id}.${phase}`}
      script={script}
      start="porao"
      save={save}
      onEnd={() => (phase === "intro" ? setPhase("choice") : phase === "after" ? setPhase("epilogue") : onEnd())}
    />
  );
}
