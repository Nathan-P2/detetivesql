"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play, Square, Volume2 } from "lucide-react";
import {
  getPortugueseVoices,
  isSpeechSupported,
  pickDefaultNoirVoice,
  stripMarkdownForSpeech,
} from "@/lib/audio/narrator";

interface NarratorPlayerProps {
  text: string;
  compact?: boolean;
}

const SPEEDS = [1, 1.5, 2] as const;

export function NarratorPlayer({ text, compact = false }: NarratorPlayerProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const [rate, setRate] = useState<number>(1);
  const [usingFallback, setUsingFallback] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  };

  useEffect(() => {
    stopAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (isSpeechSupported()) {
        window.speechSynthesis.cancel();
      }
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const playWithWebSpeechFallback = () => {
    if (!isSpeechSupported()) {
      setStatus("idle");
      return;
    }
    setUsingFallback(true);
    window.speechSynthesis.cancel();
    const cleanText = stripMarkdownForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "pt-BR";
    utterance.rate = rate;
    utterance.pitch = 0.78;

    const ptVoices = getPortugueseVoices();
    const maleVoice = pickDefaultNoirVoice(ptVoices);
    if (maleVoice) utterance.voice = maleVoice;

    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");

    window.speechSynthesis.speak(utterance);
    setStatus("playing");
  };

  const handlePlayOrResume = async () => {
    if (status === "paused") {
      if (usingFallback && isSpeechSupported()) {
        window.speechSynthesis.resume();
        setStatus("playing");
        return;
      }
      if (audioRef.current) {
        await audioRef.current.play();
        setStatus("playing");
        return;
      }
    }

    stopAll();
    setUsingFallback(false);

    const cacheKey = text;
    let blobUrl = blobCacheRef.current.get(cacheKey);

    if (!blobUrl) {
      setStatus("loading");
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voice: "pt-BR-AntonioNeural" }),
        });

        if (!res.ok) {
          throw new Error("TTS API error");
        }

        const blob = await res.blob();
        blobUrl = URL.createObjectURL(blob);
        blobCacheRef.current.set(cacheKey, blobUrl);
      } catch {
        playWithWebSpeechFallback();
        return;
      }
    }

    const audio = new Audio(blobUrl);
    audio.playbackRate = rate;
    audioRef.current = audio;
    audio.onended = () => setStatus("idle");
    audio.onerror = () => playWithWebSpeechFallback();

    try {
      await audio.play();
      setStatus("playing");
    } catch {
      playWithWebSpeechFallback();
    }
  };

  const handlePause = () => {
    if (usingFallback && isSpeechSupported()) {
      window.speechSynthesis.pause();
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
    setStatus("paused");
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(rate as (typeof SPEEDS)[number]);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setRate(next);
    if (audioRef.current && !usingFallback) {
      audioRef.current.playbackRate = next;
    } else if (usingFallback && (status === "playing" || status === "paused")) {
      stopAll();
    }
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 rounded border border-noir-amber/30 bg-noir-bg/75 px-3 py-1.5 ${
        compact ? "text-[11px]" : "text-xs"
      }`}
    >
      <Volume2 className="h-3.5 w-3.5 shrink-0 text-noir-amber" />

      <div className="flex items-center gap-1">
        {status === "loading" ? (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1 rounded border border-noir-amber/40 bg-noir-amber/10 px-2.5 py-0.5 font-mono text-[11px] text-noir-amber"
          >
            <Loader2 className="h-3 w-3 animate-spin" />
            Carregando...
          </button>
        ) : status === "playing" ? (
          <button
            type="button"
            onClick={handlePause}
            className="inline-flex items-center gap-1 rounded border border-noir-amber/50 bg-noir-amber/15 px-2.5 py-0.5 font-mono text-[11px] text-noir-amber transition hover:bg-noir-amber/25"
            title="Pausar"
          >
            <Pause className="h-3 w-3" />
            Pausar
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePlayOrResume}
            className="inline-flex items-center gap-1 rounded border border-noir-amber/50 bg-noir-amber/15 px-2.5 py-0.5 font-mono text-[11px] text-noir-amber transition hover:bg-noir-amber/25"
            title={status === "paused" ? "Continuar" : "Ouvir"}
          >
            <Play className="h-3 w-3 fill-current" />
            {status === "paused" ? "Continuar" : "Ouvir"}
          </button>
        )}

        {(status === "playing" || status === "paused") && (
          <button
            type="button"
            onClick={stopAll}
            className="inline-flex items-center rounded border border-noir-border bg-noir-surface p-1 text-noir-muted transition hover:text-red-300"
            title="Parar"
          >
            <Square className="h-3 w-3 fill-current" />
          </button>
        )}
      </div>

      {status === "playing" && (
        <div className="flex h-3 items-end gap-0.5 px-1" aria-hidden="true">
          <span className="h-2 w-0.5 animate-pulse bg-noir-amber" />
          <span className="h-3 w-0.5 animate-pulse bg-noir-amber [animation-delay:150ms]" />
          <span className="h-1.5 w-0.5 animate-pulse bg-noir-amber [animation-delay:300ms]" />
        </div>
      )}

      <button
        type="button"
        onClick={cycleSpeed}
        className="ml-auto rounded border border-noir-border bg-noir-surface px-1.5 py-0.5 font-mono text-[10px] text-noir-muted transition hover:text-noir-ink"
        title="Velocidade da voz"
      >
        {rate}x
      </button>
    </div>
  );
}
