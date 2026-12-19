import type { DetectiveCase } from "@/lib/ai/case-schema";
import {
  checkResultContainsClue,
  createServerDatabase,
  executeReadOnlyQuery,
} from "./engine";

export interface ValidationReport {
  valid: boolean;
  errors: string[];
}

export async function validateCaseWithSql(
  caseData: DetectiveCase
): Promise<ValidationReport> {
  const errors: string[] = [];
  let db;

  try {
    db = await createServerDatabase(caseData.dataset);
  } catch (err) {
    return {
      valid: false,
      errors: [
        `Falha ao popular banco SQLite com o dataset gerado: ${
          err instanceof Error ? err.message : String(err)
        }`,
      ],
    };
  }

  try {
    for (const chapter of caseData.chapters) {
      const result = executeReadOnlyQuery(db, chapter.referenceQuery);
      if (result.error) {
        errors.push(
          `Capítulo ${chapter.number}: erro na referenceQuery ("${chapter.referenceQuery}") -> ${result.error}`
        );
        continue;
      }
      if (result.rowCount === 0) {
        errors.push(
          `Capítulo ${chapter.number}: referenceQuery retornou 0 linhas ("${chapter.referenceQuery}").`
        );
        continue;
      }
      const hasClue = checkResultContainsClue(result, chapter.keyMatchValues);
      if (!hasClue) {
        errors.push(
          `Capítulo ${chapter.number}: resultado da referenceQuery não contém nenhum dos keyMatchValues (${chapter.keyMatchValues.join(
            ", "
          )}).`
        );
      }
    }
  } finally {
    db.close();
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
