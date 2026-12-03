import { describe, expect, it } from 'vitest';
import { buildShareText, formatDuration } from './shareText';
import type { RoundSummary } from './scoring';

describe('formatDuration', () => {
  it.each([
    [0, '0s'],
    [45_000, '45s'],
    [60_000, '1m00s'],
    [134_000, '2m14s'],
    [134_400, '2m14s'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});

describe('buildShareText', () => {
  it('matches the Slack-ready format', () => {
    const summary: RoundSummary = {
      score: 8,
      total: 10,
      totalTimeMs: 134_000,
      rank: 'specialist',
      byLevel: {
        beginner: { correct: 4, total: 4 },
        intermediate: { correct: 3, total: 3 },
        advanced: { correct: 1, total: 3 },
      },
      byTopic: {},
      weakestTopic: null,
    };
    expect(buildShareText(summary, 'https://quiz.example.com/')).toBe(
      [
        '🧠 Quiz Claude Code — 8/10 (Especialista)',
        'Iniciante 4/4 · Intermediário 3/3 · Avançado 1/3',
        '⏱ 2m14s',
        'Jogue também: https://quiz.example.com/',
      ].join('\n'),
    );
  });
});
