import { NextResponse } from "next/server";
import { generateCaseWithOpenRouter } from "@/lib/ai/openrouter";

export async function POST(request: Request) {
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
