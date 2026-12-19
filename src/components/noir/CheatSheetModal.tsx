"use client";

import React from "react";
import { X, BookOpen } from "lucide-react";
import { SQL_CHEAT_SHEET } from "@/lib/sql/schema";

interface CheatSheetModalProps {
  open: boolean;
  onClose: () => void;
}

export function CheatSheetModal({ open, onClose }: CheatSheetModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-noir-border bg-noir-dossier p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-noir-border pb-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-noir-amber" />
            <h2 className="font-typewriter text-xl text-noir-ink">
              Manual de Bolso SQL
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-noir-muted transition hover:bg-noir-surface hover:text-noir-ink"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          {SQL_CHEAT_SHEET.map((section) => (
            <div key={section.chapter} className="space-y-2">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-noir-amber">
                {section.chapter}
              </h3>
              <div className="space-y-2">
                {section.commands.map((cmd) => (
                  <div
                    key={cmd.syntax}
                    className="rounded border border-noir-border/80 bg-noir-bg/70 p-3"
                  >
                    <code className="block font-mono text-xs text-amber-200">
                      {cmd.syntax}
                    </code>
                    <p className="mt-1 text-xs text-noir-muted">{cmd.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
