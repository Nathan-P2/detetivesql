"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Database, Sparkles } from "lucide-react";
import type { QueryResult } from "@/lib/sql/engine";

interface ResultTableProps {
  result: QueryResult | null;
  clueDetected: boolean;
  onSelectCellValue?: (value: string) => void;
}

export function ResultTable({
  result,
  clueDetected,
  onSelectCellValue,
}: ResultTableProps) {
  if (!result) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-dashed border-noir-border bg-noir-surface/50 p-6 text-center">
        <Database className="mb-2 h-6 w-6 text-noir-muted" />
        <p className="font-dossier text-sm text-noir-muted">
          Execute uma consulta SQL acima para inspecionar os arquivos da delegacia.
        </p>
      </div>
    );
  }

  if (result.error) {
    return (
      <div className="rounded-lg border border-noir-crimson/60 bg-noir-crimson/10 p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-red-300">
              Erro na Consulta SQL
            </p>
            <p className="mt-1 font-dossier text-sm text-red-200/90">
              {result.error}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-noir-border bg-noir-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-noir-border bg-noir-dossier px-3.5 py-2">
        <div className="flex items-center gap-2 font-mono text-xs text-noir-muted">
          <span>
            <strong className="text-noir-ink">{result.rowCount}</strong>{" "}
            {result.rowCount === 1 ? "registro" : "registros"}
          </span>
          <span>•</span>
          <span>{result.durationMs} ms</span>
        </div>

        {clueDetected && (
          <div className="inline-flex items-center gap-1.5 rounded border border-noir-emerald/60 bg-noir-emerald/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Pista relevante encontrada! Clique em um valor para copiar.
          </div>
        )}
      </div>

      {result.rowCount === 0 ? (
        <div className="p-6 text-center font-dossier text-sm text-noir-muted">
          A consulta foi executada com sucesso, mas nenhum registro corresponde aos filtros.
        </div>
      ) : (
        <div className="max-h-[320px] overflow-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="sticky top-0 bg-noir-dossier text-noir-amber">
              <tr>
                {result.columns.map((col) => (
                  <th
                    key={col}
                    className="border-b border-noir-border px-3 py-2 font-semibold uppercase tracking-wider whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-noir-border/60">
              {result.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="transition hover:bg-noir-amber/5"
                >
                  {row.map((cell, cIdx) => {
                    const display = cell === null ? "NULL" : String(cell);
                    return (
                      <td
                        key={cIdx}
                        onClick={() => {
                          if (cell !== null && onSelectCellValue) {
                            onSelectCellValue(String(cell));
                          }
                        }}
                        title={
                          cell !== null && onSelectCellValue
                            ? "Clique para usar este valor na resposta"
                            : undefined
                        }
                        className={`max-w-[260px] truncate px-3 py-2 ${
                          cell === null
                            ? "italic text-noir-muted/60"
                            : "cursor-pointer text-noir-ink hover:text-noir-amber"
                        }`}
                      >
                        {display}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {onSelectCellValue && result.rowCount > 0 && (
        <div className="flex items-center gap-1.5 border-t border-noir-border/60 bg-noir-bg/50 px-3 py-1.5 font-mono text-[11px] text-noir-muted">
          <CheckCircle2 className="h-3 w-3 text-noir-amber" />
          Dica: clique em qualquer célula da tabela para preencher o campo de resposta.
        </div>
      )}
    </div>
  );
}
