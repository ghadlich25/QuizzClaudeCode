import { describe, expect, it } from 'vitest';
import { getRank, summarize } from './scoring';
import type { AnsweredQuestion, Question } from './types';
import { makeQuestion } from '../test/fixtures';

describe('getRank', () => {
  it.each([
    [0, 'explorer'],
    [4, 'explorer'],
    [5, 'practitioner'],
    [7, 'practitioner'],
    [8, 'specialist'],
    [9, 'specialist'],
    [10, 'master'],
  ] as const)('score %i → %s', (score, rank) => {
    expect(getRank(score)).toBe(rank);
  });
});

describe('summarize', () => {
  const round: Question[] = [
    makeQuestion({ id: 'B01', level: 'beginner', topic: 'concepts' }),
    makeQuestion({ id: 'B02', level: 'beginner', topic: 'security' }),
    makeQuestion({ id: 'I01', level: 'intermediate', topic: 'daily-use' }),
    makeQuestion({ id: 'A01', level: 'advanced', topic: 'security' }),
    makeQuestion({ id: 'A02', level: 'advanced', topic: 'extensibility' }),
  ];
  const answers: AnsweredQuestion[] = [
    { questionId: 'B01', userAnswer: true, status: 'correct', timeMs: 5000 },
    { questionId: 'B02', userAnswer: false, status: 'wrong', timeMs: 7000 },
    { questionId: 'I01', userAnswer: true, status: 'correct', timeMs: 3000 },
    { questionId: 'A01', userAnswer: null, status: 'timeout', timeMs: 30000 },
    { questionId: 'A02', userAnswer: true, status: 'correct', timeMs: 4000 },
  ];

  it('computes score, total time and rank', () => {
    const s = summarize(round, answers);
    expect(s.score).toBe(3);
    expect(s.total).toBe(5);
    expect(s.totalTimeMs).toBe(49000);
    expect(s.rank).toBe('explorer');
  });

  it('aggregates by level and topic', () => {
    const s = summarize(round, answers);
    expect(s.byLevel).toEqual({
      beginner: { correct: 1, total: 2 },
      intermediate: { correct: 1, total: 1 },
      advanced: { correct: 1, total: 2 },
    });
    expect(s.byTopic.security).toEqual({ correct: 0, total: 2 });
    expect(s.byTopic.concepts).toEqual({ correct: 1, total: 1 });
  });

  it('points to the topic with the most mistakes', () => {
    expect(summarize(round, answers).weakestTopic).toBe('security');
  });

  it('returns null weakest topic when everything is correct', () => {
    const perfect = answers.map((a) => ({ ...a, status: 'correct' as const }));
    expect(summarize(round, perfect).weakestTopic).toBeNull();
  });
});
