import Image from "next/image";
import { Character, type CharacterProps } from "@/components/cast/Character";
import { Backdrop } from "@/components/scene/Backdrop";
import { SCENERY } from "@/components/scene/places";
import { Kit } from "@/components/site/Kit";
import { LiveStage } from "@/components/site/LiveStage";
import { CAST, type CastId } from "@/lib/campaign/cast";
import { CHAPTERS, MISSIONS } from "@/lib/campaign/chapters";
import { MANUAL } from "@/lib/campaign/manual";
import { TABLES } from "@/lib/sql/schema";
import board from "../../../public/images/jogo/quadro.webp";
import talk from "../../../public/images/jogo/converse.webp";
import lie from "../../../public/images/jogo/derrube.webp";
import paper from "../../../public/images/jogo/jornal.webp";
import desk from "../../../public/images/jogo/pergunte.webp";
import rank from "../../../public/images/jogo/suba.webp";

const START = "Começar a investigação";

type Cue = { who: CastId; mood: CharacterProps["mood"]; x: number; h: number };

/** Who stands in the street, from the back to the front: x is the middle of the figure, h its height. */
const STREET: Cue[] = [
  { who: "bruno", mood: "desconfiado", x: 13, h: 86 },
  { who: "rangel", mood: "feliz", x: 87, h: 84 },
  { who: "vance", mood: "desconfiado", x: 72.5, h: 88 },
  { who: "clara", mood: "feliz", x: 28, h: 88 },
  { who: "iris", mood: "neutro", x: 60, h: 80 },
  { who: "voce", mood: "desconfiado", x: 43.5, h: 99 },
];

const LINEUP: { who: CastId; mood: CharacterProps["mood"]; h: number }[] = [
  { who: "iris", mood: "neutro", h: 78 },
  { who: "clara", mood: "feliz", h: 84 },
  { who: "bruno", mood: "bravo", h: 98 },
  { who: "vance", mood: "desconfiado", h: 92 },
  { who: "helena", mood: "neutro", h: 86 },
  { who: "otavio", mood: "feliz", h: 84 },
  { who: "vitor", mood: "medo", h: 82 },
  { who: "rangel", mood: "bravo", h: 90 },
];

const WORK = [
  {
    id: "conversas",
    title: "Converse com quem estava lá",
    text: "Você responde com razão, empatia ou ironia, e a pessoa reage ao tom que ouviu.",
    picture: talk,
    alt: "O comissário Rangel espera a resposta, com três opções na tela: ironia, razão e empatia",
  },
  {
    id: "missoes",
    title: "Consulte o arquivo em SQL",
    text: "A consulta roda em SQLite, no seu navegador, e a máquina do porão imprime o resultado em papel contínuo.",
    picture: desk,
    alt: "Uma consulta com ORDER BY, o resultado impresso em papel contínuo e as gavetas do arquivo ao lado",
  },
  {
    id: "confrontos",
    title: "Derrube a versão falsa",
    text: "Escolha a prova que contradiz a fala. Se errar, o suspeito ri e o papel sai riscado.",
    picture: lie,
    alt: "O curador Arthur Vance atrás de um carimbo com a palavra Mentira, e quatro provas na mesa",
  },
  {
    id: "patentes",
    title: "Suba de patente",
    text: "Estrelas viram pontos, e cada promoção libera uma habilidade para as próximas missões.",
    picture: rank,
    alt: "A personagem de quem joga, com chapéu e distintivo, promovida a Detetive Especial",
  },
];

const FIGURES = [
  [CHAPTERS.length, "capítulos"],
  [MISSIONS.length, "missões em SQL"],
  [TABLES.length, "tabelas no arquivo"],
  [2, "finais, e você escolhe"],
] as const;

const QUESTIONS = [
  ["Preciso saber SQL?", "Dá para começar do zero. O capítulo 1 abre com SELECT e FROM, e cada técnica nova chega com um exemplo que roda na hora."],
  ["Quanto custa?", "É de graça e sem cadastro. Basta assinar a carta de transferência com o nome que você quiser."],
  ["E se eu travar numa missão?", "O detetive anterior deixou três anotações para cada uma. Cada anotação custa uma estrela, e a terceira traz a consulta inteira."],
  ["Onde fica o meu progresso?", "No navegador em que você jogou. Se limpar os dados do site ou trocar de aparelho, a campanha recomeça do capítulo 1."],
  ["Funciona no celular?", "Funciona. A mesa vira três abas, e um toque na gaveta escreve o nome da tabela na consulta."],
] as const;

const teaches = (chapter: (typeof CHAPTERS)[number]) =>
  chapter.steps.flatMap((step) => (step.kind === "mission" && step.teaches ? [MANUAL[step.teaches].name] : []));

const Chevron = () => (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const Mark = () => (
  <>
    <span className="mark mark--initial" aria-hidden="true">
      D
    </span>
    Detetive SQL
  </>
);

const ChapterLinks = ({ from, to }: { from: number; to: number }) =>
  CHAPTERS.slice(from, to).map((chapter) => (
    <a key={chapter.number} href={`#capitulo-${chapter.number}`}>
      {chapter.title}
      <span>{teaches(chapter)[0]}</span>
    </a>
  ));

/** The game has its own root layout, so the way in is a plain link and a full page load. */
export default function Home() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Ir para o conteúdo
          </a>
          <a className="nav__logo" href="#top">
            <Mark />
          </a>
          <nav className="nav__links" aria-label="Principal">
            <div className="nav__item">
              <a className="nav__link" href="#jogo">
                Jogo <Chevron />
              </a>
              <div className="nav__menu">
                <div className="wrap grid">
                  <div className="menu-col span-3">
                    <p className="t-label">Em cena</p>
                    <a href="#conversas">
                      Conversas<span>Três tons de resposta</span>
                    </a>
                    <a href="#confrontos">
                      Confrontos<span>A prova certa derruba a versão</span>
                    </a>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">No porão</p>
                    <a href="#missoes">
                      Missões<span>Consultas em SQL</span>
                    </a>
                    <a href="#patentes">
                      Patentes<span>Estrelas, pontos e habilidades</span>
                    </a>
                  </div>
                  <a className="menu-card span-3 start-10" href="#quadro">
                    <div className="panel">
                      <Image className="frame__img" src={board} alt="" sizes="302px" />
                    </div>
                    <span className="t-card">Quadro de provas</span>
                    <span className="t-small muted">Os capítulos presos num fio só</span>
                  </a>
                </div>
              </div>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#elenco">
                Elenco
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#capitulos">
                Capítulos <Chevron />
              </a>
              <div className="nav__menu">
                <div className="wrap grid">
                  <div className="menu-col span-3">
                    <p className="t-label">O roubo</p>
                    <ChapterLinks from={0} to={4} />
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">O acerto de contas</p>
                    <ChapterLinks from={4} to={8} />
                  </div>
                </div>
              </div>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#perguntas">
                Perguntas
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <a className="btn btn--primary" href="/quadro">
              {START}
            </a>
          </div>
          <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu" suppressHydrationWarning>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero hero--product" data-enter="" aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text hero__in">
              <div className="hero__head">
                <div>
                  <h1 id="hero-h">Detetive SQL, um jogo de investigação</h1>
                  <p className="hero__lead">
                    Um diamante sumiu em novembro de 1954 e as pistas estão em {TABLES.length} tabelas. Você ouve os suspeitos, consulta o arquivo em
                    SQL e faz a prisão. De graça, no navegador.
                  </p>
                </div>
                <div className="btn-row">
                  <a className="btn btn--primary" href="/quadro">
                    {START}
                    <Arrow />
                  </a>
                  <a className="btn btn--secondary" href="#jogo">
                    Ver como se joga
                  </a>
                </div>
              </div>
              <LiveStage className="hero__stage street">
                <Backdrop place="rua" />
                <div className="street-cast" style={{ "--luz": SCENERY.rua.light } as React.CSSProperties}>
                  {STREET.map(({ who, mood, x, h }) => (
                    <div key={who} data-who={who} style={{ "--x": `${x}%`, "--h": `${h}%` } as React.CSSProperties}>
                      <Character who={who} mood={mood} look={{ skin: 3, hair: 3, tone: 0 }} stage={5} />
                    </div>
                  ))}
                </div>
              </LiveStage>
            </div>
          </div>
        </section>

        <section className="section blackout" id="caso" aria-labelledby="caso-h">
          <LiveStage className="blackout-set">
            <Backdrop place="galeria" />
            <div className="blackout-dark" />
          </LiveStage>
          <div className="wrap">
            <div className="section-head">
              <h2 id="caso-h">Doze minutos de apagão na Galeria Lumière</h2>
              <p>
                Às 22:38 de 14 de novembro de 1954 a luz cai em Cidade Cinzenta. Às 22:50 ela volta, o cofre está aberto e o Diamante Escarlate sumiu
                diante de cem convidados.
              </p>
              <p>
                O caso desce para o porão da 4ª Delegacia. Lá trabalham uma arquivista, uma máquina chamada Matilde e, a partir desta noite, você. O
                detetive que ocupava a sua cadeira saiu em agosto para comprar cigarro.
              </p>
            </div>
          </div>
        </section>

        <section className="section g2" id="jogo" aria-labelledby="jogo-h">
          <div className="wrap">
            <div className="group">
              <div className="section-head">
                <h2 id="jogo-h">O trabalho em cada capítulo</h2>
              </div>
              <WorkCards from={0} to={2} />
            </div>
            <WorkCards from={2} to={4} />
          </div>
        </section>

        <section className="section" id="elenco" aria-labelledby="elenco-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="elenco-h">O elenco do caso</h2>
              <p>Oito pessoas com versões para conferir no arquivo. Elas respiram, piscam e mudam de cara quando a prova aparece.</p>
            </div>
            <LiveStage className="lineup fill">
              <ul>
                {LINEUP.map(({ who, mood, h }) => (
                  <li key={who}>
                    <div className="lineup-spot">
                      <div style={{ "--h": `${h}%` } as React.CSSProperties}>
                        <Character who={who} mood={mood} />
                      </div>
                    </div>
                    <h3>{CAST[who].name}</h3>
                    <p>{CAST[who].role}</p>
                  </li>
                ))}
              </ul>
            </LiveStage>
          </div>
        </section>

        <section className="section" id="quadro" aria-labelledby="quadro-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="quadro-h">O quadro da investigação</h2>
              <p>Cada capítulo fechado prende mais uma foto no fio vermelho, e as estrelas dizem quanta ajuda você pediu.</p>
            </div>
            <div className="grid fill evidence">
              <figure className="frame frame--photo span-8">
                <Image className="frame__img" src={board} sizes="(min-width: 1024px) 846px, 92vw" alt="O quadro de cortiça com as fotos dos capítulos ligadas por um fio vermelho" />
              </figure>
              <div className="span-3 start-10 figures" data-moment="counter-rolls">
                {FIGURES.map(([count, label]) => (
                  <div key={label}>
                    <p className="t-stat">{count}</p>
                    <p className="t-small muted">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section ground-inverse" id="capitulos" aria-labelledby="capitulos-h">
          <div className="wrap">
            <div className="grid grid--top">
              <div className="span-6">
                <div className="section-head">
                  <h2 id="capitulos-h">Os capítulos e o SQL de cada um</h2>
                </div>
                <ol className="rows">
                  {CHAPTERS.map((chapter) => (
                    <li key={chapter.number} id={`capitulo-${chapter.number}`}>
                      <span className="rows__name">
                        {chapter.number}. {chapter.title}
                      </span>
                      <span className="rows__value mono">{teaches(chapter).join(", ")}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <figure className="span-6 start-7 frontpage">
                <Image src={paper} sizes="(min-width: 1024px) 628px, 92vw" alt="A primeira página da Gazeta Cinzenta: Crachá estava em dois lugares" />
              </figure>
            </div>
          </div>
        </section>

        <section className="section" id="perguntas" aria-labelledby="perguntas-h">
          <div className="wrap">
            <div className="grid grid--top">
              <div className="span-5 section-head">
                <h2 id="perguntas-h">Perguntas sobre o jogo</h2>
              </div>
              <div className="faq span-6 start-7">
                {QUESTIONS.map(([question, answer]) => (
                  <div key={question} className="faq__item">
                    <h3>{question}</h3>
                    <p>{answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--statement" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">O caso do diamante está aberto</h2>
              <p>De graça e sem cadastro.</p>
            </div>
            <a className="btn btn--primary btn--xl btn--wide" href="/quadro">
              {START}
              <Arrow />
            </a>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-5 stack-4">
                <a className="nav__logo" href="#top">
                  <Mark />
                </a>
                <p className="footer__lede">Um caso de 1954 para resolver com consultas em SQL.</p>
              </div>
              <div className="span-2 start-7 footer__col">
                <h3>Jogo</h3>
                <ul>
                  <li>
                    <a href="#conversas">Conversas</a>
                  </li>
                  <li>
                    <a href="#missoes">Missões</a>
                  </li>
                  <li>
                    <a href="#confrontos">Confrontos</a>
                  </li>
                  <li>
                    <a href="#patentes">Patentes</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Caso</h3>
                <ul>
                  <li>
                    <a href="#caso">O apagão</a>
                  </li>
                  <li>
                    <a href="#elenco">Elenco</a>
                  </li>
                  <li>
                    <a href="#quadro">Quadro de provas</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Ajuda</h3>
                <ul>
                  <li>
                    <a href="#capitulos">Capítulos</a>
                  </li>
                  <li>
                    <a href="#perguntas">Perguntas</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer__legal">
              <span>© 2026 Detetive SQL</span>
            </div>
          </div>
        </div>
      </footer>
      <Kit />
    </>
  );
}

function WorkCards({ from, to }: { from: number; to: number }) {
  return (
    <div className="grid">
      {WORK.slice(from, to).map(({ id, title, text, picture, alt }) => (
        <article key={id} id={id} className="card card--row card--open span-6">
          <h3>{title}</h3>
          <p>{text}</p>
          <div className="panel">
            <Image className="frame__img" src={picture} alt={alt} sizes="(min-width: 1024px) 628px, 92vw" />
          </div>
        </article>
      ))}
    </div>
  );
}
