"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Phone, ScrollText, SkipForward } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { Backdrop } from "@/components/scene/Backdrop";
import { SCENERY } from "@/components/scene/places";
import { playSfx } from "@/lib/audio/sfx";
import { hushVoices, prepareLine, setVoiceRate, speakLine } from "@/lib/audio/voices";
import { CAST } from "@/lib/campaign/cast";
import { outfitOf, type Save } from "@/lib/campaign/progress";
import { readScript } from "@/lib/campaign/screenplay";
import { stageAt, type Actor } from "@/lib/campaign/stage";
import { updateSave } from "@/lib/campaign/store";
import type { Beat, Choice, Line, PlaceId, Trait } from "@/lib/campaign/types";
import { TRAIT } from "./traits";
import { Dialog, useStillMotion } from "./ui";
import "./scene.css";

const isLine = (beat: Beat | undefined): beat is Line => !!beat && "who" in beat;
const isChoice = (beat: Beat | undefined): beat is Choice => !!beat && "options" in beat;

const find = (beats: Beat[], from: number, step: 1 | -1, wanted: (beat: Beat) => boolean) => {
  for (let i = from; i >= 0 && i < beats.length; i += step) if (wanted(beats[i])) return i;
  return -1;
};
const playable = (beat: Beat) => isLine(beat) || isChoice(beat);

/** Letters arrive one by one, with a breath after the punctuation. The rest is there, unseen, so nothing jumps. */
function Typed({ text, complete, rate, onDone }: { text: string; complete: boolean; rate: number; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (complete) return;
    const before = text[shown - 1] ?? "";
    const pause = text[shown] === " " && /[.!?…]/.test(before) ? 260 : /[,;:]/.test(before) ? 120 : 20;
    const timer = setTimeout(() => {
      setShown(shown + 1);
      if (shown + 1 >= text.length) done();
    }, pause / rate);
    return () => clearTimeout(timer);
  }, [text, shown, complete, rate]);
  const visible = complete ? text.length : shown;
  return (
    <>
      {text.slice(0, visible)}
      <span className="opacity-0">{text.slice(visible)}</span>
    </>
  );
}

function ActorOnStage({ actor, side, on, speaking, save }: { actor: Actor; side: "left" | "right"; on: boolean; speaking: boolean; save: Save }) {
  return (
    <div className="actor" data-side={side} data-on={on}>
      <div className="actor-in">
        <Character who={actor.who} mood={actor.mood} speaking={speaking} look={save.look} stage={outfitOf(save)} />
      </div>
    </div>
  );
}

export function Scene({
  id,
  script,
  start,
  save,
  onEnd,
}: {
  id: string;
  script: string;
  /** Where the story was when the scene began; the script may move it. */
  start: PlaceId;
  save: Save;
  onEnd: () => void;
}) {
  const still = useStillMotion();
  const [beats, setBeats] = useState(() => readScript(script));
  const [at, setAt] = useState(() => find(beats, 0, 1, playable));
  const [typed, setTyped] = useState(-1);
  const [log, setLog] = useState(false);
  const [gain, setGain] = useState<{ trait: Trait; key: number } | null>(null);

  const stage = useMemo(() => stageAt(beats, at, start), [beats, at, start]);
  const beat = beats[at];
  const line = isLine(beat) ? beat : null;
  const choice = isChoice(beat) ? beat : null;
  const say = (text: string) => text.replaceAll("{nome}", save.name);
  const complete = still || typed === at;
  const lastLine = choice ? (beats[find(beats, at, -1, isLine)] as Line | undefined) : undefined;

  const next = () => {
    if (!line) return;
    if (!complete) return setTyped(at);
    const to = find(beats, at + 1, 1, playable);
    if (to < 0) onEnd();
    else setAt(to);
  };
  const before = find(beats, at - 1, -1, isLine);
  const back = () => {
    if (before < 0) return;
    setTyped(before);
    setAt(before);
  };
  const pick = (index: number) => {
    const option = choice?.options[index];
    if (!option) return;
    updateSave((s) => ({ choices: { ...s.choices, [`${id}:${at}`]: option.trait } }));
    setGain({ trait: option.trait, key: at });
    playSfx("traitGain", { enabled: save.sfx });
    setBeats(beats.toSpliced(at, 1, { who: "voce", mood: "neutro", text: option.text }, ...option.reply));
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector("dialog[open]")) return;
    const typing = !!target.closest("button, a");
    if (event.key === "ArrowRight" || (!typing && (event.key === " " || event.key === "Enter"))) {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") back();
    else if (choice && /^[1-3]$/.test(event.key)) pick(Number(event.key) - 1);
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const spoken = line ? say(line.text) : "";
  const nextBeat = beats[find(beats, at + 1, 1, playable)];
  const ahead = isLine(nextBeat) ? nextBeat : null;
  const rateRef = useRef(save.rate);
  useEffect(() => {
    rateRef.current = save.rate;
    setVoiceRate(save.rate);
  }, [save.rate]);
  useEffect(() => {
    if (!save.voices || !line) return;
    void speakLine(line.who, spoken, rateRef.current, { mood: line.mood, via: line.via });
    if (ahead) void prepareLine(ahead.who, ahead.text.replaceAll("{nome}", save.name), { mood: ahead.mood }).catch(() => {});
    return hushVoices;
  }, [line, spoken, ahead, save.voices, save.name]);

  const speaker = line && line.who !== "narra" ? line.who : null;
  const talking = !!line && !complete;
  const note = line?.via === "nota";
  const pan = !speaker || line?.via ? 0 : stage.left?.who === speaker ? 1 : -1;

  return (
    <div className="stage" onClick={(event) => !(event.target as HTMLElement).closest("button, a, dialog") && next()}>
      <div key={`set-${stage.place}`} className="stage-set" style={{ "--pan": pan } as React.CSSProperties}>
        <Backdrop place={stage.place} />
      </div>

      <div className="stage-cast" style={{ "--luz": SCENERY[stage.place].light } as React.CSSProperties}>
        {(["left", "right"] as const).map((side) => {
          const actor = stage[side];
          const on = !!actor && actor.who === speaker && !line?.via;
          return actor && <ActorOnStage key={side + actor.who} actor={actor} side={side} on={on} speaking={on && talking} save={save} />;
        })}
        {line?.via === "tel" && speaker && (
          <figure key={speaker} className="phone-panel">
            <div>
              <Character who={speaker} mood={line.mood} speaking={talking} />
            </div>
            <figcaption>
              <Phone size={16} aria-hidden /> Ao telefone
            </figcaption>
          </figure>
        )}
      </div>

      <p key={`name-${stage.place}`} className="rise stage-place">
        {SCENERY[stage.place].name}
      </p>

      <section aria-label="Diálogo" className={`talk ${note ? "talk-note paper" : ""}`}>
        {gain && (
          <p key={gain.key} className="talk-gain" role="status">
            {TRAIT[gain.trait].name} +1
          </p>
        )}
        {(speaker || choice) && (
          <p key={choice ? "voce" : speaker} className="talk-name">
            <strong>{choice || speaker === "voce" ? save.name : CAST[speaker!].name}</strong>
            {speaker && speaker !== "voce" && <span>{note ? "por escrito" : CAST[speaker].role}</span>}
          </p>
        )}

        {line && (
          <>
            <p aria-live="polite" className="sr-only">
              {speaker ? `${speaker === "voce" ? save.name : CAST[speaker].name}: ` : ""}
              {spoken}
            </p>
            <p aria-hidden className={`talk-text ${speaker ? "" : "talk-narration"}`}>
              <Typed key={at} text={spoken} complete={complete} rate={save.rate} onDone={() => setTyped(at)} />
            </p>
          </>
        )}

        {choice && (
          <div className="grid gap-3">
            {lastLine && <p className="text-base leading-6 text-muted">{say(lastLine.text)}</p>}
            <ol className="grid gap-2">
              {choice.options.map((option, i) => {
                const { name, Icon } = TRAIT[option.trait];
                return (
                  <li key={option.text} className="rise" style={{ "--i": i } as React.CSSProperties}>
                    <button type="button" className="talk-option" onClick={() => pick(i)}>
                      <span>{option.text}</span>
                      <small>
                        <Icon size={16} aria-hidden /> {name}
                      </small>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        <div className="mt-3 flex items-center gap-1">
          <button type="button" className="btn btn-quiet btn-icon" onClick={back} disabled={before < 0} aria-label="Fala anterior">
            <ArrowLeft size={20} />
          </button>
          <button type="button" className="btn btn-quiet btn-icon" onClick={() => setLog(true)} aria-label="Reler a conversa">
            <ScrollText size={20} />
          </button>
          <button type="button" className="btn btn-quiet" onClick={onEnd}>
            <SkipForward size={18} aria-hidden />
            <span>
              Pular<span className="max-sm:hidden"> cena</span>
            </span>
          </button>
          {line && (
            <button type="button" className={`btn ml-auto ${note ? "btn-paper" : "btn-amber"}`} onClick={next}>
              Continuar <ArrowRight size={18} aria-hidden className={complete ? "talk-next" : "opacity-40"} />
            </button>
          )}
        </div>
      </section>

      <Dialog open={log} onClose={() => setLog(false)} label="Conversa até aqui" className="w-[min(680px,calc(100vw-32px))]">
        <div className="max-h-[80dvh] overflow-y-auto rounded-xl border border-line bg-panel p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="headline text-3xl">Conversa até aqui</h2>
            <button type="button" className="btn btn-line" onClick={() => setLog(false)}>
              Fechar
            </button>
          </div>
          <ol className="mt-5 grid gap-4">
            {beats.slice(0, at + 1).filter(isLine).map((l, i) => (
              <li key={i} className="leading-6">
                {l.who !== "narra" && <strong className="block text-amber">{l.who === "voce" ? save.name : CAST[l.who].name}</strong>}
                <span className={l.who === "narra" ? "text-muted italic" : ""}>{say(l.text)}</span>
              </li>
            ))}
          </ol>
        </div>
      </Dialog>
    </div>
  );
}
