import { Backdrop } from "@/components/scene/Backdrop";
import type { Headline, PlaceId } from "@/lib/campaign/types";
import "./newspaper.css";

export function Newspaper({ headline, place }: { headline: Headline; place: PlaceId }) {
  return (
    <article className="gazette paper">
      <header>
        <p className="gazette-name headline">A Gazeta Cinzenta</p>
        <p>Cidade Cinzenta, novembro de 1954</p>
      </header>
      <h2 className="gazette-title headline">{headline.title}</h2>
      <div className="gazette-body">
        <div className="gazette-photo">
          <Backdrop place={place} still />
        </div>
        <p>{headline.deck}</p>
      </div>
      <ul>
        {headline.briefs.map((brief) => (
          <li key={brief}>{brief}</li>
        ))}
      </ul>
    </article>
  );
}
