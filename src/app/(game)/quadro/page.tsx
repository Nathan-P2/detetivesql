import type { Metadata } from "next";
import { Board } from "@/components/game/Board";

export const metadata: Metadata = { title: "Quadro de investigação" };

export default function BoardPage() {
  return <Board />;
}
