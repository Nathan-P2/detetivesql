"use client";

import React from "react";
import CodeMirror from "@uiw/react-codemirror";
import { sql, SQLite } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";
import { Play, Trash2, Terminal } from "lucide-react";

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  disabled?: boolean;
}

export function SqlEditor({
  value,
  onChange,
  onRun,
  disabled = false,
}: SqlEditorProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!disabled) {
        onRun();
      }
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className="flex flex-col overflow-hidden rounded-lg border border-noir-border bg-noir-surface shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-noir-border bg-noir-dossier px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-noir-amber" />
          <span className="font-mono text-xs uppercase tracking-wider text-noir-ink">
            Terminal SQL
          </span>
          <span className="hidden font-mono text-[11px] text-noir-muted sm:inline">
            (Ctrl/Cmd + Enter para executar)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 rounded border border-noir-border px-2.5 py-1 font-mono text-[11px] text-noir-muted transition hover:border-noir-muted hover:text-noir-ink"
          >
            <Trash2 className="h-3 w-3" />
            Limpar
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 rounded bg-noir-amber px-3 py-1 font-mono text-xs font-semibold text-noir-bg transition hover:bg-amber-400 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Executar
          </button>
        </div>
      </div>

      <div className="text-sm">
        <CodeMirror
          value={value}
          height="180px"
          theme={oneDark}
          placeholder="Escreva sua consulta SQL aqui... (Ctrl/Cmd + Enter para executar)"
          extensions={[sql({ dialect: SQLite })]}
          onChange={(val) => onChange(val)}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            foldGutter: false,
            autocompletion: true,
          }}
        />
      </div>
    </div>
  );
}
