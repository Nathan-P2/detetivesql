"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Character } from "@/components/cast/Character";
import { Backdrop } from "@/components/scene/Backdrop";
import { SCENERY } from "@/components/scene/places";
import { playSfx } from "@/lib/audio/sfx";
import { outfitFor, PERKS, RANKS, type PerkId, type Save } from "@/lib/campaign/progress";
import { updateSave } from "@/lib/campaign/store";
import "./rankup.css";

const OUTFITS = ["", "Colete e gravata, por conta da casa.", "O sobretudo chegou. Agora parece sério.", "Distintivo e chapéu. Ninguém mais pede o seu crachá."];

/** The ceremony between two steps: a title, new clothes and one skill to choose. */
export function RankUp({ save }: { save: Save }) {
  const rank = save.perks.length + 1;
  const outfit = outfitFor(rank);
  const [perk, setPerk] = useState<PerkId | null>(null);
  const left = (Object.keys(PERKS) as PerkId[]).filter((id) => !save.perks.includes(id));

  const fanfare = useEffectEvent(() => playSfx("rankUp", { enabled: save.sfx }));
  useEffect(() => {
    fanfare();
  }, []);

  return (
    <div className="rankup" style={{ "--luz": SCENERY.gabinete.light } as React.CSSProperties}>
      <Backdrop place="gabinete" />
      <div className="rankup-who">
        <Character who="voce" mood="feliz" look={save.look} stage={outfit} />
      </div>
      <section className="rankup-sheet">
        <p className="stamp stamp-in text-2xl">Promoção</p>
        <h1 className="headline mt-5 text-5xl lg:text-6xl">{RANKS[rank].name}</h1>
        {outfit > outfitFor(rank - 1) && <p className="mt-3 text-lg leading-7 text-muted">{OUTFITS[outfit]}</p>}
        <fieldset className="mt-6">
          <legend className="mb-3 text-lg font-semibold">Escolha uma habilidade</legend>
          <div className="grid gap-2">
            {left.map((id, i) => (
              <label key={id} className="perk rise" style={{ "--i": i + 2 } as React.CSSProperties}>
                <input type="radio" name="habilidade" value={id} checked={perk === id} onChange={() => setPerk(id)} />
                <span>
                  <strong>{PERKS[id].name}</strong>
                  {PERKS[id].text}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          className="btn btn-amber mt-6 w-full sm:w-auto"
          disabled={!perk}
          onClick={() => {
            if (!perk) return;
            playSfx("stamp", { enabled: save.sfx });
            updateSave((s) => ({ perks: [...s.perks, perk] }));
          }}
        >
          Assumir o posto
        </button>
      </section>
    </div>
  );
}
