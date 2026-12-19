const THEME_DESCRIPTIONS: Record<string, string> = {
  joia: "Roubo de uma joia lendária ou relíquia valiosa em uma galeria, hotel ou leilão privado.",
  mansao: "Mistério em uma mansão isolada durante uma tempestade (furto de testamento, envenenamento ou desaparecimento).",
  corporativo: "Chantagem, espionagem industrial ou desvio milionário em uma corporação sombria.",
  arte: "Obra de arte rara desaparecida de um museu ou coleção particular.",
  aleatorio: "Qualquer mistério noir envolvente (roubo, chantagem, sabotagem ou fraude) em ambiente clássico de detetive.",
};

export function buildCaseGenerationPrompt(themeKey: string = "aleatorio"): string {
  const themeDesc = THEME_DESCRIPTIONS[themeKey] ?? THEME_DESCRIPTIONS.aleatorio;

  return `Você é um roteirista de romances policiais NOIR e especialista em SQLite.
Gere um caso completo e inédito para o jogo "Detetive SQL" em JSON VÁLIDO (sem markdown, sem comentários, apenas o objeto JSON puro).

TEMA ESCOLHIDO: ${themeDesc}

REGRAS OBRIGATÓRIAS:
1. Idioma: Toda a história, títulos, descrições, depoimentos, perguntas, dicas e epílogo devem estar em Português do Brasil com tom NOIR envolvente.
2. Nomes de tabelas e colunas: EXATAMENTE em inglês conforme o schema abaixo:
   - crime_reports: id, case_code, title, location, incident_date (YYYY-MM-DD), incident_time (HH:MM), summary, reported_by
   - suspects: id, name, alias (string ou null), role, age, has_criminal_record (0 ou 1), motive_notes, alibi_location
   - interviews: id, suspect_id, interview_date, statement, interviewer
   - access_logs: id, suspect_id, location, entry_time (HH:MM), exit_time (HH:MM), badge_status (ex: 'VALID', 'CLONED', 'EXPIRED')
   - financial_records: id, suspect_id, record_date, amount (número), transaction_type ('WIRE_IN', 'WIRE_OUT', 'CASH'), counterparty, description
   - evidence: id, location_found, item_type, description, linked_suspect_id (número ou null), collected_at
3. Integridade referencial:
   - Crie pelo menos 5 suspeitos (ids 1..5 ou mais), 2+ boletins em crime_reports, 5+ depoimentos em interviews, 7+ registros em access_logs, 5+ registros em financial_records, 4+ itens em evidence.
   - Todo suspect_id e linked_suspect_id (quando não null) DEVE existir em suspects.id.
4. Progressão exata dos 4 capítulos:
   - Capítulo 1 (difficulty: "Iniciante", sqlConcepts: ["SELECT", "FROM", "WHERE", "LIKE"]): descobrir o case_code ou dado-chave do crime principal em crime_reports.
   - Capítulo 2 (difficulty: "Intermediário", sqlConcepts: ["AND", "BETWEEN", "ORDER BY", "LIMIT"]): filtrar access_logs por local/horário/badge_status.
   - Capítulo 3 (difficulty: "Avançado", sqlConcepts: ["INNER JOIN", "GROUP BY", "HAVING", "SUM"]): cruzar suspects e financial_records (ou access_logs) com agregação.
   - Capítulo 4 (difficulty: "Mestre", sqlConcepts: ["Múltiplos JOINs", "Subquery"]): cruzar suspects + interviews + access_logs/evidence para desmascarar o único culpado.
5. Consistência SQL:
   - Cada capítulo DEVE ter uma "referenceQuery" SQLite válida (apenas SELECT), que retorne pelo menos 1 linha e contenha os valores listados em "keyMatchValues" e "acceptedAnswers".
   - "acceptedAnswers" deve conter a resposta exata esperada do jogador (curta e objetiva, ex: um código ou nome completo).
   - "hints" deve ser um array com exatamente 3 strings progressivas.

FORMATO JSON EXATO:
{
  "id": "ai-case-temp",
  "title": "...",
  "subtitle": "...",
  "theme": "...",
  "createdAt": "2026-12-02T00:00:00.000Z",
  "source": "ai",
  "setting": {
    "city": "...",
    "year": "...",
    "crimeScene": "...",
    "synopsis": "...",
    "detectiveIntro": "..."
  },
  "epilogue": "...",
  "dataset": {
    "crime_reports": [...],
    "suspects": [...],
    "interviews": [...],
    "access_logs": [...],
    "financial_records": [...],
    "evidence": [...]
  },
  "chapters": [
    {
      "number": 1,
      "title": "...",
      "difficulty": "Iniciante",
      "sqlConcepts": ["SELECT", "FROM", "WHERE", "LIKE"],
      "narrative": "...",
      "objective": "...",
      "question": "...",
      "answerPlaceholder": "...",
      "acceptedAnswers": ["..."],
      "keyMatchValues": ["..."],
      "referenceQuery": "SELECT ...",
      "hints": ["...", "...", "..."],
      "successMessage": "..."
    },
    { "number": 2, "difficulty": "Intermediário", ... },
    { "number": 3, "difficulty": "Avançado", ... },
    { "number": 4, "difficulty": "Mestre", ... }
  ]
}`;
}
