"use client";

import type { MouseEvent } from "react";
import { isAccepted, PRINT_LIMIT, type QueryResult } from "@/lib/sql/engine";
import "./sql.css";

/** What Matilde printed: continuous paper, one sheet for each question. */
export function ResultTable({
  result,
  highlight,
  onPick,
}: {
  result: QueryResult;
  /** Answers to mark on the paper. */
  highlight?: readonly string[];
  onPick?: (value: string) => void;
}) {
  const pick = (event: MouseEvent) => {
    const cell = (event.target as HTMLElement).closest("td");
    if (cell?.dataset.value) onPick?.(cell.dataset.value);
  };
  return result.prints.map((print, i) => (
    <section key={i} className="print paper" aria-label={`Impressão ${i + 1}`}>
      <div className="overflow-x-auto">
        <table onClick={pick} data-pick={!!onPick || undefined}>
          <thead>
            <tr>
              {print.columns.map((column, c) => (
                <th key={c} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {print.rows.map((row, r) => (
              <tr key={r} style={r < 14 ? ({ "--i": r } as React.CSSProperties) : undefined} className={r < 14 ? "print-row" : undefined}>
                {row.map((cell, c) => (
                  <td
                    key={c}
                    data-value={cell ?? undefined}
                    data-number={typeof cell === "number" || undefined}
                    data-mark={(highlight && cell !== null && isAccepted(String(cell), highlight)) || undefined}
                  >
                    {cell ?? <i>em branco</i>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {print.total === 0
          ? "Nenhuma linha."
          : print.total > PRINT_LIMIT
            ? `A Matilde imprimiu ${PRINT_LIMIT} de ${print.total} linhas.`
            : `${print.total} ${print.total === 1 ? "linha" : "linhas"}`}
      </p>
    </section>
  ));
}
