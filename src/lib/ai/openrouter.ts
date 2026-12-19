import { DetectiveCaseSchema, type DetectiveCase } from "./case-schema";
import { buildCaseGenerationPrompt } from "./prompt";
import { validateCaseWithSql } from "@/lib/sql/validator";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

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
  messages: { role: "system" | "user" | "assistant"; content: string }[]
): Promise<string> {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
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

  const configuredModel = process.env.OPENROUTER_MODEL?.trim() || "openrouter/free";
  const models = Array.from(
    new Set([
      configuredModel,
      "openrouter/free",
      "google/gemma-3-27b-it:free",
      "meta-llama/llama-3.3-70b-instruct:free",
    ])
  );

  const basePrompt = buildCaseGenerationPrompt(theme);
  let lastError = "Falha desconhecida ao gerar caso.";

  for (const model of models) {
    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
      {
        role: "system",
        content:
          "Você responde exclusivamente com JSON válido, sem texto extra antes ou depois.",
      },
      { role: "user", content: basePrompt },
    ];

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const raw = await callOpenRouter(apiKey, model, messages);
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
        lastError = err instanceof Error ? err.message : String(err);
        messages.push({
          role: "user",
          content: `O JSON anterior falhou na validação: ${lastError}. Corrija e retorne APENAS o JSON válido completo.`,
        });
      }
    }
  }

  throw new Error(lastError);
}
