"use client";

import { useSyncExternalStore } from "react";
import { playSfx } from "@/lib/audio/sfx";
import { MEDALS, NEW_SAVE, type Save } from "./progress";

const KEY = "detetive_sql_campanha_v2";

let cache: Save | null = null;
const listeners = new Set<() => void>();

function read(): Save {
  if (cache) return cache;
  try {
    cache = { ...NEW_SAVE, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") } as Save;
  } catch {
    cache = NEW_SAVE;
  }
  return cache;
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateSave(change: (save: Save) => Partial<Save>): Save {
  const before = read();
  cache = { ...before, ...change(before) };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Private mode or full storage: the campaign goes on, it just will not be remembered.
  }
  if (before.name && cache.name && cache.sfx) {
    const unlocked = MEDALS.some((m) => !m.won(before) && m.won(cache!));
    if (unlocked) {
      setTimeout(() => playSfx("medal", { enabled: cache?.sfx }), 650);
    }
  }
  listeners.forEach((l) => l());
  return cache;
}

/** The saved campaign, or null while the page is still the server's copy. */
export function useSave(): Save | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
