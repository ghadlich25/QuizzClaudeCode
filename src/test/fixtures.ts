import { LEVELS, TOPICS, type Level, type Question, type Topic } from '../domain/types';

const PREFIX: Record<Level, string> = { beginner: 'B', intermediate: 'I', advanced: 'A' };

export function makeQuestion(overrides: Partial<Question> & Pick<Question, 'id'>): Question {
  return {
    level: 'beginner',
    topic: 'concepts',
    statement: `Statement ${overrides.id}`,
    answer: true,
    explanation: 'Primeira frase. Segunda frase.',
    docUrl: 'https://example.com/docs',
    ...overrides,
  };
}

/** 20 questions per level, topics cycling through all 4, answers alternating. */
export function makeBank(perLevel = 20): Question[] {
  return LEVELS.flatMap((level) =>
    Array.from({ length: perLevel }, (_, i) =>
      makeQuestion({
        id: `${PREFIX[level]}${String(i + 1).padStart(2, '0')}`,
        level,
        topic: TOPICS[i % TOPICS.length] as Topic,
        answer: i % 2 === 0,
      }),
    ),
  );
}
