import { Lock, Medal } from "lucide-react";
import { Character } from "@/components/cast/Character";
import { MEDALS, outfitOf, PERKS, rankOf, traitsOf, xpOf, type Save } from "@/lib/campaign/progress";
import { RankMeter } from "./Reward";
import { TRAIT } from "./traits";
import "./profile.css";

/** The player's service record: face, rank, skills, temper and medals. */
export function Profile({ save }: { save: Save }) {
  const traits = traitsOf(save);
  const most = Math.max(1, traits[0].count);
  return (
    <div className="profile">
      <header className="profile-card paper">
        <div className="profile-photo">
          <Character who="voce" look={save.look} stage={outfitOf(save)} title={`Retrato de ${save.name}`} />
        </div>
        <div className="min-w-0">
          <h2 className="headline font-sans text-[2.125rem] [overflow-wrap:anywhere]">{save.name}</h2>
          <p className="mt-2 leading-6">{rankOf(save).name}</p>
          <p className="leading-6">{xpOf(save)} pontos</p>
        </div>
      </header>

      <section>
        <RankMeter save={save} />
      </section>

      <section>
        <h3>Habilidades</h3>
        {save.perks.length === 0 ? (
          <p className="text-muted">Cada promoção dá direito a uma.</p>
        ) : (
          <ul className="grid gap-2">
            {save.perks.map((id) => (
              <li key={id} className="profile-perk">
                <strong>{PERKS[id].name}</strong>
                <span>{PERKS[id].text}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3>Seu jeito de perguntar</h3>
        <ul className="grid gap-2">
          {traits.map(({ trait, count }) => {
            const { name, Icon } = TRAIT[trait];
            return (
              <li key={trait} className="grid grid-cols-[1.25rem_5.5rem_1fr_2ch] items-center gap-2 leading-6">
                <Icon size={18} aria-hidden className="text-amber" />
                <span>{name}</span>
                <span className="meter" aria-hidden>
                  <i style={{ "--from": 0, "--to": count / most } as React.CSSProperties} />
                </span>
                <span className="text-right tabular-nums">{count}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3>Medalhas</h3>
        <ul className="grid gap-1">
          {MEDALS.map((medal) => {
            const won = medal.won(save);
            if (medal.secret && !won) return null;
            return (
              <li key={medal.id} className="profile-medal" data-won={won}>
                {won ? <Medal size={20} aria-hidden /> : <Lock size={18} aria-hidden />}
                <span>
                  <strong>{medal.name}</strong> {medal.text}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
