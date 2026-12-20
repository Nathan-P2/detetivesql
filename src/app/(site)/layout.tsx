import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import "./home.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--face-archivo" });
const martian = Martian_Mono({ subsets: ["latin"], weight: "400", variable: "--face-martian" });

const title = "Detetive SQL: jogo de investigação em SQL, de graça no navegador";
const description =
  "Um diamante sumiu em 1954 e as pistas estão em 19 tabelas. Ouça os suspeitos, consulte o arquivo em SQL e faça a prisão em oito capítulos.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", locale: "pt_BR", title, description },
  twitter: { card: "summary_large_image" },
  other: { "site-kind": "gaming", "page-type": "software" },
};

export const viewport: Viewport = { themeColor: "#0d0f12", colorScheme: "dark" };

/** Words wait for the entrance and figures for their roll, with a way out if a script never comes. */
const GUARD = `(c=>{c.add("m-enter","mo-js");setTimeout(()=>c.add("m-enter-done"),700);setTimeout(()=>c.add("mo-safe"),2500)})(document.documentElement.classList)`;

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      data-type="software"
      data-radius="soft"
      data-ground="sand"
      data-buttons="pill"
      data-motion=""
      className={`${archivo.variable} ${martian.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* eslint-disable @next/next/no-css-tags -- the design kit is plain files that its own scripts also look up by path */}
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/moments/counter-rolls/moment.css" />
        {/* eslint-enable @next/next/no-css-tags */}
        <script dangerouslySetInnerHTML={{ __html: GUARD }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
