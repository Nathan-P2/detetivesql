import { CAST } from "./cast";
import { MOODS, PLACES, TRAITS, type Beat, type Choice, type Line } from "./types";

const LINE = /^(?:(tel|nota) )?(\w+)(?: \((\w+)\))?: (.+)$/;
const OPTION = /^\* \[(\w+)\] (.+)$/;

function oneOf<T extends string>(list: readonly T[], value: string, source: string): T {
  if (!list.includes(value as T)) throw new Error(`Roteiro: "${value}" não existe em: ${source}`);
  return value as T;
}

function readLine(source: string): Line {
  const match = source.match(LINE);
  if (!match) throw new Error(`Roteiro: linha que não é fala: ${source}`);
  const [, via, who, mood = "neutro", text] = match;
  return {
    who: oneOf([...(Object.keys(CAST) as (keyof typeof CAST)[]), "narra"] as const, who, source),
    mood: oneOf(MOODS, mood, source),
    text,
    ...(via ? { via: via as Line["via"] } : {}),
  };
}

/**
 * Reads a scene written as a screenplay:
 *   @porao                      changes the place
 *   iris (feliz): fala          a line; `tel` or `nota` in front for phone and paper
 *   * [ironia] resposta         an option for the player
 *   > iris: fala                the reply to the option above
 */
export function readScript(script: string): Beat[] {
  const beats: Beat[] = [];
  let choice: Choice | null = null;
  for (const raw of script.split("\n")) {
    const source = raw.trim();
    if (!source) continue;
    const option = source.match(OPTION);
    if (option) {
      if (!choice) beats.push((choice = { options: [] }));
      choice.options.push({ trait: oneOf(TRAITS, option[1], source), text: option[2], reply: [] });
    } else if (source.startsWith("> ")) {
      if (!choice) throw new Error(`Roteiro: resposta sem opção: ${source}`);
      choice.options.at(-1)!.reply.push(readLine(source.slice(2)));
    } else {
      choice = null;
      beats.push(source.startsWith("@") ? { place: oneOf(PLACES, source.slice(1), source) } : readLine(source));
    }
  }
  return beats;
}
