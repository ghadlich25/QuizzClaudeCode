import { describe, expect, it } from 'vitest';
import rawBank from '../data/questions.json';
import { QuestionBankSchema, validateContentRules } from './schema';
import { makeBank, makeQuestion } from '../test/fixtures';

describe('questions.json', () => {
  it('matches the schema', () => {
    const result = QuestionBankSchema.safeParse(rawBank);
    expect(result.success, JSON.stringify(result.error?.issues, null, 2)).toBe(true);
  });

  it('follows every content rule', () => {
    const bank = QuestionBankSchema.parse(rawBank);
    expect(validateContentRules(bank)).toEqual([]);
  });

  it('has 60 questions', () => {
    expect(QuestionBankSchema.parse(rawBank).questions).toHaveLength(60);
  });
});

describe('validateContentRules', () => {
  const base = { version: 1, updatedAt: '2026-12-03' };

  it('accepts a valid synthetic bank', () => {
    expect(validateContentRules({ ...base, questions: makeBank() })).toEqual([]);
  });

  it('detects duplicate ids, long statements, http links and bad prefixes', () => {
    const questions = makeBank();
    questions[1] = { ...questions[1]!, id: 'B01' };
    questions[2] = { ...questions[2]!, statement: 'x'.repeat(201) };
    questions[3] = { ...questions[3]!, docUrl: 'http://example.com' };
    questions[4] = { ...questions[4]!, id: 'A99' };
    const errors = validateContentRules({ ...base, questions }).join('\n');
    expect(errors).toMatch(/duplicate id/);
    expect(errors).toMatch(/longer than 200/);
    expect(errors).toMatch(/https/);
    expect(errors).toMatch(/prefix/);
  });

  it('detects wrong level size, false ratio and topic coverage', () => {
    const questions = makeBank()
      .filter((q) => q.id !== 'B20')
      .map((q) =>
        q.level === 'advanced' ? { ...q, answer: true, topic: 'security' as const } : q,
      );
    const errors = validateContentRules({ ...base, questions }).join('\n');
    expect(errors).toMatch(/beginner: expected 20/);
    expect(errors).toMatch(/advanced: false-answer ratio/);
    expect(errors).toMatch(/advanced: must cover at least 3 topics/);
  });

  it('requires explanations with 2–4 sentences', () => {
    const questions = makeBank();
    questions[0] = makeQuestion({ id: 'B01', explanation: 'Só uma frase.' });
    expect(validateContentRules({ ...base, questions }).join('\n')).toMatch(/2–4 sentences/);
  });
});
