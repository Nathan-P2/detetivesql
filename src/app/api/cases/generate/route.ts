import { NextResponse } from "next/server";
import { generateCaseWithOpenRouter } from "@/lib/ai/openrouter";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
// shortcut: per-instance memory (resets on cold start, not shared across Vercel instances) and trusts proxy IP headers; move to a Vercel Firewall rate-limit rule or KV if abuse shows up.
const attemptsByIp = new Map<string, number[]>();

function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

// Counts attempts (not successes): failed generations still spend tokens.
function takeRateLimitSlot(ip: string): number | null {
  const now = Date.now();
  for (const [key, times] of attemptsByIp) {
    if (times[times.length - 1] <= now - RATE_WINDOW_MS) attemptsByIp.delete(key);
  }
  const recent = (attemptsByIp.get(ip) ?? []).filter((t) => t > now - RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    return Math.ceil((recent[0] + RATE_WINDOW_MS - now) / 1000);
  }
  recent.push(now);
  attemptsByIp.set(ip, recent);
  return null;
}

export async function POST(request: Request) {
  const retryAfter = takeRateLimitSlot(clientIp(request));
  if (retryAfter !== null) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: `Você já abriu ${RATE_LIMIT} casos na última hora. Tente de novo em ${Math.ceil(retryAfter / 60)} minuto(s), ou jogue um caso já arquivado.`,
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const theme = typeof body?.theme === "string" ? body.theme : "aleatorio";

    if (!process.env.OPENROUTER_API_KEY?.trim()) {
      return NextResponse.json(
        {
          code: "MISSING_API_KEY",
          message:
            "Configure OPENROUTER_API_KEY no arquivo .env.local para gerar casos inéditos com IA, ou jogue o Caso Piloto.",
        },
        { status: 400 }
      );
    }

    const caseData = await generateCaseWithOpenRouter(theme);
    return NextResponse.json({ caseData });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao gerar caso com OpenRouter.";
    if (message === "MISSING_API_KEY") {
      return NextResponse.json(
        {
          code: "MISSING_API_KEY",
          message:
            "Configure OPENROUTER_API_KEY no arquivo .env.local para gerar casos inéditos com IA, ou jogue o Caso Piloto.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        code: "GENERATION_FAILED",
        message: `Não foi possível gerar o caso agora: ${message}`,
      },
      { status: 502 }
    );
  }
}
