import { DetectiveCaseSchema, type DetectiveCase } from "./case-schema";
import { buildCaseGenerationPrompt } from "./prompt";
import { validateCaseWithSql } from "@/lib/sql/validator";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
// A função da Vercel morre em 300s: paramos antes para devolver um erro legível.
const TOTAL_BUDGET_MS = 270_000;
const CALL_TIMEOUT_MS = 150_000;
const MIN_CALL_MS = 20_000;

function extractJsonObject(rawText: string): string {
  const withoutFences = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const firstBrace = withoutFences.indexOf("{");
  const lastBrace = withoutFences.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("A resposta da IA não continha um objeto JSON válido.");
  }
  return withoutFences.slice(firstBrace, lastBrace + 1);
}

async function callOpenRouter(
  apiKey: string,
  model: string,
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  timeoutMs: number
): Promise<string> {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Detetive SQL",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenRouter HTTP ${response.status} (${model}): ${body.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error(`Resposta vazia do modelo ${model}.`);
  }
  return content;
}

export async function generateCaseWithOpenRouter(
  theme: string = "aleatorio"
): Promise<DetectiveCase> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }

  // Grátis mais rápidos que passaram na validação em dez/2026; "openrouter/free" estourava o tempo.
  const configuredModel =
    process.env.OPENROUTER_MODEL?.trim() || "prime-intellect/intellect-4:free";
  const models = Array.from(
    new Set([
      configuredModel,
      "prime-intellect/intellect-4:free",
      "nvidia/nemotron-3-ultra-550b-a55b:free",
    ])
  );

  const basePrompt = buildCaseGenerationPrompt(theme);
  const errors: string[] = [];
  const deadline = Date.now() + TOTAL_BUDGET_MS;

  outer: for (const model of models) {
    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
      {
        role: "system",
        content:
          "Você responde exclusivamente com JSON válido, sem texto extra antes ou depois.",
      },
      { role: "user", content: basePrompt },
    ];

    for (let attempt = 0; attempt < 2; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining < MIN_CALL_MS) break outer;
      try {
        const raw = await callOpenRouter(
          apiKey,
          model,
          messages,
          Math.min(CALL_TIMEOUT_MS, remaining)
        );
        const jsonStr = extractJsonObject(raw);
        const parsed = JSON.parse(jsonStr);

        parsed.id = `case-${Date.now()}`;
        parsed.createdAt = new Date().toISOString();
        parsed.source = "ai";

        const zodResult = DetectiveCaseSchema.safeParse(parsed);
        if (!zodResult.success) {
          const issues = zodResult.error.issues
            .slice(0, 5)
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; ");
          throw new Error(`Validação de schema falhou: ${issues}`);
        }

        const sqlReport = await validateCaseWithSql(zodResult.data);
        if (!sqlReport.valid) {
          throw new Error(`Validação SQL falhou: ${sqlReport.errors.join(" | ")}`);
        }

        return zodResult.data;
      } catch (err) {
        if (err instanceof Error && err.name === "TimeoutError") {
          errors.push(`${model}: demorou demais para responder`);
          continue outer; // modelo lento: tenta o próximo em vez de repetir
        }
        const lastError = err instanceof Error ? err.message : String(err);
        errors.push(`${model}: ${lastError.slice(0, 160)}`);
        // 429/5xx: repetir no mesmo modelo só gasta tempo, pula para o próximo.
        if (lastError.startsWith("OpenRouter HTTP")) continue outer;
        messages.push({
          role: "user",
          content: `O JSON anterior falhou na validação: ${lastError}. Corrija e retorne APENAS o JSON válido completo.`,
        });
      }
    }
  }

  throw new Error(errors.join(" | ") || "Falha desconhecida ao gerar caso.");
}
