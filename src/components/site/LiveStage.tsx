"use client";

import { useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

/** A drawing that moves by itself always comes with a way to stop it. */
export function LiveStage({ className, children }: { className: string; children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={className} data-paused={paused || undefined}>
      {children}
      <button type="button" className="loop-pause" aria-label={paused ? "Continuar a animação" : "Pausar a animação"} onClick={() => setPaused(!paused)}>
        {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
      </button>
    </div>
  );
}
