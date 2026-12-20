import type { MissionStep } from "@/lib/campaign/types";
import "./evidence.css";

/** The folder of papers: something to read, or to put on the table. */
export function Evidence({
  clues,
  selected,
  spent,
  onSelect,
}: {
  clues: MissionStep[];
  selected?: string | null;
  /** Papers that already failed against this statement. */
  spent?: ReadonlySet<string>;
  onSelect?: (id: string) => void;
}) {
  return (
    <ul className="evidence">
      {clues.toReversed().map(({ id, clue }) => {
        const paper = (
          <>
            <strong>{clue.title}</strong>
            <span>{clue.text}</span>
          </>
        );
        return (
          <li key={id}>
            {onSelect ? (
              <button type="button" className="evidence-card paper" aria-pressed={selected === id} disabled={spent?.has(id)} onClick={() => onSelect(id)}>
                {paper}
              </button>
            ) : (
              <p className="evidence-card paper">{paper}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
