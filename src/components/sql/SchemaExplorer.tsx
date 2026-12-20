"use client";

import { useState } from "react";
import { ChevronDown, CornerDownRight, KeyRound } from "lucide-react";
import type { TableMeta } from "@/lib/sql/schema";

/** The drawers of the archive. Touching a name writes it in the question. */
export function SchemaExplorer({
  tables,
  chapter,
  open: first,
  onInsert,
  samplesOf,
}: {
  tables: TableMeta[];
  chapter: number;
  open?: string;
  onInsert: (text: string) => void;
  /** With the right skill, each column shows what is inside. */
  samplesOf?: (table: string) => Promise<Record<string, string>>;
}) {
  const [open, setOpen] = useState<string | null>(first ?? null);
  const [samples, setSamples] = useState<Record<string, Record<string, string>>>({});

  const toggle = (name: string) => {
    setOpen(open === name ? null : name);
    if (open !== name && samplesOf && !samples[name]) {
      void samplesOf(name).then((found) => setSamples((all) => ({ ...all, [name]: found })));
    }
  };

  return (
    <ul className="grid gap-2">
      {tables.toReversed().map((table) => {
        const isOpen = open === table.name;
        return (
          <li key={table.name} className="drawer" data-open={isOpen}>
            <button type="button" className="drawer-front" aria-expanded={isOpen} onClick={() => toggle(table.name)}>
              <span className="drawer-label">{table.name}</span>
              {table.chapter === chapter && chapter > 1 && <span className="text-sm font-semibold text-amber">nova</span>}
              <ChevronDown size={18} aria-hidden className="drawer-arrow" />
            </button>
            <div className="drawer-body" inert={!isOpen}>
              <div>
                <p className="px-3 pt-2 text-[0.9375rem] leading-6 text-muted">{table.description}</p>
                <ul className="p-1.5">
                  <li>
                    <button type="button" className="drawer-column" onClick={() => onInsert(table.name)}>
                      <CornerDownRight size={16} aria-hidden className="text-amber" /> Escrever {table.name}
                    </button>
                  </li>
                  {table.columns.map((column) => (
                    <li key={column.name}>
                      <button type="button" className="drawer-column" onClick={() => onInsert(column.name)}>
                        <span className="font-mono text-ink">{column.name}</span>
                        <span className="min-w-0 flex-1 text-muted">
                          {column.description}
                          {column.fk && (
                            <span className="flex items-center gap-1.5 text-teal">
                              <KeyRound size={14} aria-hidden /> {column.fk}
                            </span>
                          )}
                          {samples[table.name]?.[column.name] && (
                            <span className="block text-amber">{samples[table.name][column.name]}</span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
