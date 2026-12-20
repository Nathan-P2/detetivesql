import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChapterPlayer } from "@/components/game/ChapterPlayer";
import { CHAPTERS } from "@/lib/campaign/chapters";

export function generateStaticParams() {
  return CHAPTERS.map(({ number }) => ({ numero: String(number) }));
}

const find = async (params: Promise<{ numero: string }>) => {
  const { numero } = await params;
  return CHAPTERS.find((c) => String(c.number) === numero) ?? notFound();
};

export async function generateMetadata({ params }: PageProps<"/capitulo/[numero]">): Promise<Metadata> {
  const { number, title } = await find(params);
  return { title: `Capítulo ${number}: ${title}` };
}

async function Chapter({ params }: Pick<PageProps<"/capitulo/[numero]">, "params">) {
  const { number } = await find(params);
  return <ChapterPlayer number={number} />;
}

export default function ChapterPage({ params }: PageProps<"/capitulo/[numero]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Chapter params={params} />
    </Suspense>
  );
}
