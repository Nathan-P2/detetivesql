"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { PenLine } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { HAIRS, SKINS, TONES } from "@/components/cast/player";
import { Backdrop } from "@/components/scene/Backdrop";
import { SCENERY } from "@/components/scene/places";
import { playSfx } from "@/lib/audio/sfx";
import { NEW_SAVE, type Look, type Save } from "@/lib/campaign/progress";
import "./enlist.css";

function Swatches({
  legend,
  name,
  colors,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  colors: { name: string; color: string }[];
  value: number;
  onChange: (index: number) => void;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((option, i) => (
          <label key={option.name} className="swatch" style={{ "--cor": option.color } as CSSProperties}>
            <input type="radio" name={name} className="sr-only" checked={value === i} onChange={() => onChange(i)} />
            <span className="sr-only">{option.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The transfer letter is the character sheet: a name, a face and a signature. */
export function Enlist({ signed, onSign }: { signed: boolean; onSign: (who: Pick<Save, "name" | "look" | "voices">) => void }) {
  const [name, setName] = useState("");
  const [look, setLook] = useState<Look>(NEW_SAVE.look);
  const [voices, setVoices] = useState(false);
  const change = (part: Partial<Look>) => setLook({ ...look, ...part });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim() && !signed) {
      playSfx("stamp");
      onSign({ name: name.trim(), look, voices });
    }
  };

  return (
    <div className="enlist" style={{ "--luz": SCENERY.gabinete.light } as CSSProperties}>
      <Backdrop place="gabinete" />
      <div className="enlist-who">
        <Character key={`${look.skin}${look.hair}${look.tone}`} who="voce" mood={signed ? "feliz" : "neutro"} look={look} title="Como você vai aparecer" />
      </div>

      <form onSubmit={submit} className="enlist-letter paper">
        <header>
          <p>4ª Delegacia de Cidade Cinzenta</p>
          <h1 className="headline font-sans text-[2.75rem] lg:text-6xl">Carta de transferência</h1>
        </header>
        <div className="grid gap-5">
          <label className="grid gap-1">
            <span className="enlist-legend">Nome</span>
            <input
              className="enlist-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              required
              autoComplete="off"
              spellCheck={false}
              placeholder="Como a cidade vai te chamar"
            />
          </label>
          <fieldset>
            <legend>Corte de cabelo</legend>
            <div className="flex flex-wrap gap-2">
              {HAIRS.map((hair, i) => (
                <label key={hair.name} className="cut">
                  <input type="radio" name="corte" className="sr-only" checked={look.hair === i} onChange={() => change({ hair: i })} />
                  {hair.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-x-8 gap-y-5">
            <Swatches legend="Pele" name="pele" colors={SKINS.map((s) => ({ name: s.name, color: s.skin }))} value={look.skin} onChange={(skin) => change({ skin })} />
            <Swatches legend="Cor do cabelo" name="cor" colors={TONES.map((t) => ({ name: t.name, color: t.base }))} value={look.tone} onChange={(tone) => change({ tone })} />
          </div>
          <label className="enlist-voices">
            <input type="checkbox" checked={voices} onChange={(e) => setVoices(e.target.checked)} />
            <span>Ouvir as falas em voz alta. O texto passa por um serviço de voz na internet.</span>
          </label>
        </div>
        <div className="mt-6 flex items-center gap-5">
          <button type="submit" className="btn btn-paper" disabled={!name.trim() || signed}>
            <PenLine size={18} aria-hidden /> Assinar e descer
          </button>
          {signed && (
            <p role="status" className="stamp stamp-in text-2xl">
              Aceita
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
