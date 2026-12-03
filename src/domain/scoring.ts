import {
  LEVELS,
  TOPICS,
  type AnsweredQuestion,
  type Level,
  type Question,
  type Rank,
  type Topic,
} from './types';

export interface Tally {
  correct: number;
  total: number;
}

export interface RoundSummary {
  score: number;
  total: number;
  totalTimeMs: number;
  rank: Rank;
  byLevel: Record<Level, Tally>;
  byTopic: Partial<Record<Topic, Tally>>;
  /** Topic with the most mistakes; null when there are none. */
  weakestTopic: Topic | null;
}

export function getRank(score: number): Rank {
  if (score >= 10) return 'master';
  if (score >= 8) return 'specialist';
  if (score >= 5) return 'practitioner';
  return 'explorer';
}

export function summarize(
  round: readonly Question[],
  answers: readonly AnsweredQuestion[],
): RoundSummary {
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, { correct: 0, total: 0 }])) as Record<
    Level,
    Tally
  >;
  const byTopic: Partial<Record<Topic, Tally>> = {};
  let score = 0;
  let totalTimeMs = 0;

  for (const question of round) {
    const answer = byId.get(question.id);
    const isCorrect = answer?.status === 'correct';
    if (isCorrect) score += 1;
    totalTimeMs += answer?.timeMs ?? 0;

    byLevel[question.level].total += 1;
    if (isCorrect) byLevel[question.level].correct += 1;

    const topicTally = (byTopic[question.topic] ??= { correct: 0, total: 0 });
    topicTally.total += 1;
    if (isCorrect) topicTally.correct += 1;
  }

  let weakestTopic: Topic | null = null;
  let mostMistakes = 0;
  for (const topic of TOPICS) {
    const tally = byTopic[topic];
    if (!tally) continue;
    const mistakes = tally.total - tally.correct;
    if (mistakes > mostMistakes) {
      mostMistakes = mistakes;
      weakestTopic = topic;
    }
  }

  return {
    score,
    total: round.length,
    totalTimeMs,
    rank: getRank(score),
    byLevel,
    byTopic,
    weakestTopic,
  };
}
