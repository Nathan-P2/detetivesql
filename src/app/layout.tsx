import type { Metadata } from "next";
import { Special_Elite, Courier_Prime, JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

const specialElite = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-typewriter",
});

const courierPrime = Courier_Prime({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-dossier",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Detetive SQL — Mistérios Noir em Banco de Dados",
  description:
    "Resolva crimes noir investigando bancos de dados reais com SQL progressivo. Casos inéditos gerados por IA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${specialElite.variable} ${courierPrime.variable} ${jetbrainsMono.variable} ${inter.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-noir-bg text-noir-ink font-sans selection:bg-noir-amber/30 selection:text-noir-ink">
        {children}
      </body>
    </html>
  );
}
