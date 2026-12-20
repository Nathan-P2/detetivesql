"use client";

import { useId, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { playSfx } from "@/lib/audio/sfx";
import { CAST } from "@/lib/campaign/cast";
import { CHAPTERS } from "@/lib/campaign/chapters";
import { MANUAL, type TechniqueId } from "@/lib/campaign/manual";
import { cluesUpTo, NEW_SAVE, type Save } from "@/lib/campaign/progress";
import { peopleMet } from "@/lib/campaign/stage";
import { updateSave } from "@/lib/campaign/store";
import { Evidence } from "./Evidence";
import { Profile } from "./Profile";
import { Dialog } from "./ui";
import "./notebook.css";

const TABS = ["Dossiê", "Técnicas", "Anotações", "Perguntas", "Ficha"] as const;
type Tab = (typeof TABS)[number];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-quiet btn-icon flex-none"
      aria-label={copied ? "Copiado" : "Copiar a pergunta"}
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}
      onBlur={() => setCopied(false)}
    >
      {copied ? <Check size={18} className="text-amber" /> : <Copy size={18} />}
    </button>
  );
}

function Query({ text }: { text: string }) {
  return (
    <div className="notebook-query">
      <pre>{text}</pre>
      <CopyButton text={text} />
    </div>
  );
}

function Dossier({ save }: { save: Save }) {
  const people = peopleMet(CHAPTERS, save.steps, save.chapter);
  const clues = cluesUpTo(save, CHAPTERS.length);
  return (
    <>
      <h3>Pessoas</h3>
      {people.length === 0 && <p className="text-muted">Você ainda não conversou com ninguém nesta cidade.</p>}
      <ul className="notebook-people">
        {people.map((who) => (
          <li key={who}>
            <div className="notebook-face">
              <Character who={who} />
            </div>
            <p>
              <strong>{CAST[who].name}</strong>
              <span>{CAST[who].role}</span>
              {CAST[who].bio}
            </p>
          </li>
        ))}
      </ul>
      <h3 className="mt-8">Provas</h3>
      {clues.length === 0 ? <p className="text-muted">A pasta está vazia. A Matilde resolve isso.</p> : <Evidence clues={clues} />}
    </>
  );
}

function Techniques({ save }: { save: Save }) {
  const known = new Set<TechniqueId>();
  for (const { number, steps } of CHAPTERS) {
    const reached = number < save.chapter ? steps.length : number === save.chapter ? (save.steps[number] ?? 0) + 1 : 0;
    for (const step of steps.slice(0, reached)) if (step.kind === "mission" && step.teaches) known.add(step.teaches);
  }
  if (known.size === 0) return <p className="text-muted">A primeira técnica aparece na primeira missão.</p>;
  return (
    <ul className="grid gap-6 lg:grid-cols-2">
      {[...known].reverse().map((id) => (
        <li key={id}>
          <h3>{MANUAL[id].name}</h3>
          <p className="leading-6">{MANUAL[id].text}</p>
          <Query text={MANUAL[id].example} />
        </li>
      ))}
    </ul>
  );
}

function Settings({ save }: { save: Save }) {
  const [sure, setSure] = useState(false);
  const id = useId();
  return (
    <div className="grid content-start gap-8">
      <section>
        <h3>Sons</h3>
        <label className="notebook-check">
          <input
            type="checkbox"
            checked={save.sfx}
            onChange={(e) => {
              const sfx = e.target.checked;
              updateSave(() => ({ sfx }));
              if (sfx) playSfx("clueFound", { enabled: true });
            }}
          />
          Efeitos sonoros
        </label>
        <p className="mt-1 leading-6 text-muted">Carimbos, alertas da Matilde, conquistas, promoções e erros.</p>
      </section>
      <section>
        <h3>Vozes</h3>
        <label className="notebook-check">
          <input type="checkbox" checked={save.voices} onChange={(e) => updateSave(() => ({ voices: e.target.checked }))} />
          Ler as falas em voz alta
        </label>
        <p className="mt-1 leading-6 text-muted">As falas passam por um serviço de voz na internet. Sem conexão, a voz do aparelho assume.</p>
      </section>
      <fieldset>
        <legend className="mb-2 text-lg font-semibold">Ritmo das falas</legend>
        <div className="flex gap-2">
          {[1, 1.5, 2].map((rate) => (
            <label key={rate} className="notebook-rate">
              <input type="radio" name={`${id}ritmo`} className="sr-only" checked={save.rate === rate} onChange={() => updateSave(() => ({ rate }))} />
              {{ 1: "Normal", 1.5: "Rápido", 2: "Muito rápido" }[rate]}
            </label>
          ))}
        </div>
      </fieldset>
      <section>
        <h3>Campanha</h3>
        {sure ? (
          <div role="alert" className="rounded-lg border border-red/60 bg-[#2a1514] p-4 leading-6">
            <p>Recomeçar apaga capítulos, pontos, medalhas e anotações deste navegador. Não dá para desfazer.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-line"
                onClick={() => {
                  updateSave(() => NEW_SAVE);
                  // A full load, because Next keeps the chapters already visited alive.
                  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                  location.assign("/quadro");
                }}
              >
                Apagar e recomeçar
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => setSure(false)}>
                Manter a campanha
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn-line" onClick={() => setSure(true)}>
            Recomeçar a campanha
          </button>
        )}
      </section>
    </div>
  );
}

export function Notebook({ open, onClose, save }: { open: boolean; onClose: () => void; save: Save }) {
  const [tab, setTab] = useState<Tab>("Dossiê");
  const id = useId();
  return (
    <Dialog open={open} onClose={onClose} label="Caderno" className="notebook">
      <div className="notebook-box">
        <header>
          <p className="notebook-name headline">Caderno</p>
          <div role="tablist" aria-label="Caderno" className="notebook-tabs">
            {TABS.map((name) => (
              <button key={name} type="button" role="tab" aria-selected={tab === name} aria-controls={id} onClick={() => setTab(name)}>
                {name}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-quiet btn-icon flex-none" onClick={onClose} aria-label="Fechar o caderno">
            <X size={22} />
          </button>
        </header>
        <div key={tab} id={id} role="tabpanel" aria-label={tab} className="notebook-page">
          {open && tab === "Dossiê" && <Dossier save={save} />}
          {open && tab === "Técnicas" && <Techniques save={save} />}
          {open && tab === "Anotações" && (
            <textarea
              className="notebook-notes paper"
              aria-label="Suas anotações"
              placeholder="Nomes, horários, desconfianças"
              value={save.notes}
              onChange={(e) => updateSave(() => ({ notes: e.target.value }))}
            />
          )}
          {open && tab === "Perguntas" &&
            (save.history.length === 0 ? (
              <p className="text-muted">As perguntas que você fizer à Matilde ficam guardadas aqui.</p>
            ) : (
              <ul className="grid gap-2">
                {save.history.map((text) => (
                  <li key={text}>
                    <Query text={text} />
                  </li>
                ))}
              </ul>
            ))}
          {open && tab === "Ficha" && (
            <div className="grid gap-10 lg:grid-cols-2">
              <Profile save={save} />
              <Settings save={save} />
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
