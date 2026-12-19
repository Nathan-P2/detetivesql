"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, Eye, Table2, KeyRound } from "lucide-react";
import { SCHEMA_METADATA } from "@/lib/sql/schema";

interface SchemaExplorerProps {
  onInsertText: (text: string) => void;
  onPreviewTable: (tableName: string) => void;
}

export function SchemaExplorer({
  onInsertText,
  onPreviewTable,
}: SchemaExplorerProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    crime_reports: true,
    suspects: true,
  });

  const toggle = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="space-y-2.5">
      <p className="font-dossier text-xs text-noir-muted">
        Clique em uma tabela ou coluna para inserir no terminal, ou use{" "}
        <span className="text-noir-amber">Preview</span> para espiar os primeiros registros.
      </p>

      {SCHEMA_METADATA.map((table) => {
        const isOpen = !!expanded[table.name];
        return (
          <div
            key={table.name}
            className="overflow-hidden rounded border border-noir-border bg-noir-surface/80"
          >
            <div className="flex items-center justify-between px-3 py-2">
              <button
                type="button"
                onClick={() => toggle(table.name)}
                className="flex flex-1 items-center gap-2 text-left"
              >
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-noir-amber" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-noir-muted" />
                )}
                <Table2 className="h-3.5 w-3.5 text-noir-amber" />
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    onInsertText(table.name);
                  }}
                  className="font-mono text-xs font-semibold text-noir-ink hover:text-noir-amber"
                >
                  {table.name}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onPreviewTable(table.name)}
                className="inline-flex items-center gap-1 rounded border border-noir-border bg-noir-dossier px-2 py-0.5 font-mono text-[10px] uppercase text-noir-muted transition hover:border-noir-amber/50 hover:text-noir-amber"
              >
                <Eye className="h-3 w-3" />
                Preview
              </button>
            </div>

            {isOpen && (
              <div className="border-t border-noir-border/70 bg-noir-bg/50 px-3 py-2">
                <p className="mb-2 font-dossier text-[11px] text-noir-muted">
                  {table.description}
                </p>
                <div className="space-y-1">
                  {table.columns.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => onInsertText(col.name)}
                      className="flex w-full items-center justify-between rounded px-1.5 py-1 text-left transition hover:bg-noir-surface"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-amber-200/90">
                          {col.name}
                        </span>
                        {col.fk && (
                          <span
                            title={`Chave estrangeira -> ${col.fk}`}
                            className="inline-flex items-center gap-0.5 rounded bg-noir-amber/10 px-1 py-0.2 font-mono text-[9px] text-noir-amber"
                          >
                            <KeyRound className="h-2.5 w-2.5" />
                            FK
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] text-noir-muted">
                        {col.type}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
