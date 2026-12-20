"use client";

import { useEffect, useEffectEvent, type CSSProperties } from "react";
import { ArrowRight, Star } from "lucide-react";
import { playSfx } from "@/lib/audio/sfx";
import { isFinished, RANKS, rankOf, type Save } from "@/lib/campaign/progress";
import { Dialog } from "./ui";
import "./reward.css";

/** How far into the current rank, with the last gain still filling up. */
export function RankMeter({ save, gain = 0 }: { save: Save; gain?: number }) {
  const { index, xp, next, progress } = rankOf(save);
  const from = next ? Math.max(0, progress - gain / (next.xp - RANKS[index].xp)) : 1;
  return (
    <>
      <p className="mb-2 leading-6 text-balance">
        {next
          ? `Faltam ${next.xp - xp} pontos para ${next.name}.`
          : isFinished(save)
            ? "Não há patente acima desta."
            : "Para a última patente, só falta fechar o caso."}
      </p>
      <div className="meter" role="img" aria-label={`${Math.round(progress * 100)}% do caminho até a próxima patente`}>
        <i style={{ "--from": from, "--to": progress } as CSSProperties} />
      </div>
    </>
  );
}

/** The moment the case moves forward. */
export function Reward({
  open,
  stamp,
  title,
  text,
  stars,
  gain,
  save,
  onEnd,
}: {
  open: boolean;
  stamp: string;
  title: string;
  text: string;
  stars?: number;
  gain: number;
  save: Save;
  onEnd: () => void;
}) {
  const announce = useEffectEvent(() => {
    if (stars !== undefined) playSfx("missionWin", { enabled: save.sfx, stars });
    else playSfx("confrontWin", { enabled: save.sfx });
  });
  useEffect(() => {
    if (open) announce();
  }, [open]);

  return (
    <Dialog open={open} label={stamp} className="reward">
      {open && (
        <>
          <article className="paper reward-clue">
            <p className="stamp stamp-in">{stamp}</p>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-2 text-lg leading-7">{text}</p>
          </article>
          {stars !== undefined && (
            <div className="reward-stars" role="img" aria-label={`${stars} de 3 estrelas`}>
              {[0, 1, 2].map((i) => (
                <Star key={i} strokeWidth={1.25} data-on={i < stars} style={{ "--i": i } as CSSProperties} />
              ))}
            </div>
          )}
          <div className="reward-xp">
            <p className="headline text-4xl text-amber">{gain > 0 ? `+${gain} pontos` : "Melhor marca mantida"}</p>
            <div className="mx-auto mt-3 max-w-[420px] text-muted">
              <RankMeter save={save} gain={gain} />
            </div>
            <button type="button" className="btn btn-amber mt-6" onClick={onEnd}>
              Continuar <ArrowRight size={18} aria-hidden />
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
