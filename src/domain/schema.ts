import { z } from 'zod';
import { LEVELS, TOPICS, type Level, type QuestionBank } from './types';

export const MAX_STATEMENT_LENGTH = 200;
export const QUESTIONS_PER_LEVEL = 20;
export const MIN_TOPICS_PER_LEVEL = 3;
export const FALSE_RATIO_RANGE = { min: 0.3, max: 0.6 } as const;

const ID_PREFIX: Record<Level, string> = { beginner: 'B', intermediate: 'I', advanced: 'A' };

export const QuestionSchema = z.object({
  id: z.string().regex(/^[BIA]\d{2}$/),
  level: z.enum(LEVELS),
  topic: z.enum(TOPICS),
  statement: z.string().min(1),
  answer: z.boolean(),
  explanation: z.string().min(1),
  docUrl: z.string().url(),
});

export const QuestionBankSchema = z.object({
  version: z.number().int().positive(),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  questions: z.array(QuestionSchema).min(1),
});

function countSentences(text: string): number {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

/** Content rules from PRD §7.1. Returns a list of human-readable errors (empty = valid). */
export function validateContentRules(bank: QuestionBank): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const q of bank.questions) {
    if (seen.has(q.id)) errors.push(`${q.id}: duplicate id`);
    seen.add(q.id);
    if (!q.id.startsWith(ID_PREFIX[q.level])) {
      errors.push(`${q.id}: id prefix does not match level "${q.level}"`);
    }
    if (q.statement.length > MAX_STATEMENT_LENGTH) {
      errors.push(`${q.id}: statement longer than ${MAX_STATEMENT_LENGTH} chars`);
    }
    if (!q.docUrl.startsWith('https://')) errors.push(`${q.id}: docUrl must use https://`);
    const sentences = countSentences(q.explanation);
    if (sentences < 2 || sentences > 4) {
      errors.push(`${q.id}: explanation must have 2–4 sentences (found ${sentences})`);
    }
  }

  for (const level of LEVELS) {
    const items = bank.questions.filter((q) => q.level === level);
    if (items.length !== QUESTIONS_PER_LEVEL) {
      errors.push(`${level}: expected ${QUESTIONS_PER_LEVEL} questions, found ${items.length}`);
    }
    const topics = new Set(items.map((q) => q.topic));
    if (topics.size < MIN_TOPICS_PER_LEVEL) {
      errors.push(`${level}: must cover at least ${MIN_TOPICS_PER_LEVEL} topics`);
    }
    if (items.length > 0) {
      const falseRatio = items.filter((q) => !q.answer).length / items.length;
      if (falseRatio < FALSE_RATIO_RANGE.min || falseRatio > FALSE_RATIO_RANGE.max) {
        errors.push(
          `${level}: false-answer ratio ${(falseRatio * 100).toFixed(0)}% outside 30–60%`,
        );
      }
    }
  }

  const allTopics = new Set(bank.questions.map((q) => q.topic));
  for (const topic of TOPICS) {
    if (!allTopics.has(topic)) errors.push(`bank: topic "${topic}" not covered`);
  }

  return errors;
}

export function parseQuestionBank(data: unknown): QuestionBank {
  return QuestionBankSchema.parse(data);
}
