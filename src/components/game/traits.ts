import { Drama, HeartHandshake, SearchCheck } from "lucide-react";
import type { Trait } from "@/lib/campaign/types";

export const TRAIT = {
  razao: { name: "Razão", Icon: SearchCheck },
  empatia: { name: "Empatia", Icon: HeartHandshake },
  ironia: { name: "Ironia", Icon: Drama },
} satisfies Record<Trait, { name: string; Icon: typeof Drama }>;
