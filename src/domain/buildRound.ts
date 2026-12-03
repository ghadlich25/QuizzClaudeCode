import { shuffle, type RandomFn } from './random';
import { LEVELS, type Level, type Question, type Topic } from './types';

export type RoundComposition = Record<Level, number>;

export const ROUND_COMPOSITION: RoundComposition = {
  beginner: 4,
  intermediate: 3,
  advanced: 3,
};

/** Picks `count` questions, preferring topics not yet used while alternatives exist. */
function pickDiverse(pool: Question[], count: number, random: RandomFn): Question[] {
  const remaining = shuffle(pool, random);
  const picked: Question[] = [];
  const usedTopics = new Set<Topic>();

  while (picked.length < count && remaining.length > 0) {
    let index = remaining.findIndex((q) => !usedTopics.has(q.topic));
    if (index === -1) {
      usedTopics.clear();
      index = 0;
    }
    const [question] = remaining.splice(index, 1);
    if (!question) break;
    picked.push(question);
    usedTopics.add(question.topic);
  }

  return shuffle(picked, random);
}

/** Builds a round: questions grouped by level (progressive), random within each level. */
export function buildRound(
  questions: readonly Question[],
  random: RandomFn,
  composition: RoundComposition = ROUND_COMPOSITION,
): Question[] {
  return LEVELS.flatMap((level) => {
    const pool = questions.filter((q) => q.level === level);
    const count = composition[level];
    if (pool.length < count) {
      throw new Error(`Not enough "${level}" questions: need ${count}, have ${pool.length}`);
    }
    return pickDiverse(pool, count, random);
  });
}
