import { z } from "zod";

export const CrimeReportSchema = z.object({
  id: z.number().int().positive(),
  case_code: z.string().min(1),
  title: z.string().min(1),
  location: z.string().min(1),
  incident_date: z.string().min(1),
  incident_time: z.string().min(1),
  summary: z.string().min(1),
  reported_by: z.string().min(1),
});

export const SuspectSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  alias: z.string().nullable(),
  role: z.string().min(1),
  age: z.number().int().positive(),
  has_criminal_record: z.number().int().min(0).max(1),
  motive_notes: z.string().min(1),
  alibi_location: z.string().min(1),
});

export const InterviewSchema = z.object({
  id: z.number().int().positive(),
  suspect_id: z.number().int().positive(),
  interview_date: z.string().min(1),
  statement: z.string().min(1),
  interviewer: z.string().min(1),
});

export const AccessLogSchema = z.object({
  id: z.number().int().positive(),
  suspect_id: z.number().int().positive(),
  location: z.string().min(1),
  entry_time: z.string().min(1),
  exit_time: z.string().min(1),
  badge_status: z.string().min(1),
});

export const FinancialRecordSchema = z.object({
  id: z.number().int().positive(),
  suspect_id: z.number().int().positive(),
  record_date: z.string().min(1),
  amount: z.number(),
  transaction_type: z.string().min(1),
  counterparty: z.string().min(1),
  description: z.string().min(1),
});

export const EvidenceSchema = z.object({
  id: z.number().int().positive(),
  location_found: z.string().min(1),
  item_type: z.string().min(1),
  description: z.string().min(1),
  linked_suspect_id: z.number().int().positive().nullable(),
  collected_at: z.string().min(1),
});

export const CaseDatasetSchema = z.object({
  crime_reports: z.array(CrimeReportSchema).min(1),
  suspects: z.array(SuspectSchema).min(4),
  interviews: z.array(InterviewSchema).min(4),
  access_logs: z.array(AccessLogSchema).min(5),
  financial_records: z.array(FinancialRecordSchema).min(4),
  evidence: z.array(EvidenceSchema).min(3),
});

export const CaseChapterSchema = z.object({
  number: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  title: z.string().min(1),
  difficulty: z.enum(["Iniciante", "Intermediário", "Avançado", "Mestre"]),
  sqlConcepts: z.array(z.string().min(1)).min(1),
  narrative: z.string().min(1),
  objective: z.string().min(1),
  question: z.string().min(1),
  answerPlaceholder: z.string().min(1),
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  keyMatchValues: z.array(z.string().min(1)).min(1),
  referenceQuery: z.string().min(1),
  hints: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
  successMessage: z.string().min(1),
});

export const DetectiveCaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  theme: z.string().min(1),
  createdAt: z.string().min(1),
  source: z.enum(["pilot", "ai"]),
  setting: z.object({
    city: z.string().min(1),
    year: z.string().min(1),
    crimeScene: z.string().min(1),
    synopsis: z.string().min(1),
    detectiveIntro: z.string().min(1),
  }),
  epilogue: z.string().min(1),
  dataset: CaseDatasetSchema,
  chapters: z.tuple([
    CaseChapterSchema,
    CaseChapterSchema,
    CaseChapterSchema,
    CaseChapterSchema,
  ]),
});

export type CrimeReport = z.infer<typeof CrimeReportSchema>;
export type Suspect = z.infer<typeof SuspectSchema>;
export type Interview = z.infer<typeof InterviewSchema>;
export type AccessLog = z.infer<typeof AccessLogSchema>;
export type FinancialRecord = z.infer<typeof FinancialRecordSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type CaseDataset = z.infer<typeof CaseDatasetSchema>;
export type CaseChapter = z.infer<typeof CaseChapterSchema>;
export type DetectiveCase = z.infer<typeof DetectiveCaseSchema>;
