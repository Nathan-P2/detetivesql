import type { Metadata, Viewport } from "next";
import { Archivo, Courier_Prime, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--face-archivo" });
const courier = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--face-courier" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--face-jetbrains" });

export const metadata: Metadata = {
  title: { default: "Detetive SQL", template: "%s · Detetive SQL" },
  description: "A campanha do Barão do Cais: oito capítulos, um porão e uma máquina que só entende SQL.",
};

export const viewport: Viewport = { themeColor: "#0d0f12", colorScheme: "dark" };

export default function GameLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${courier.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
