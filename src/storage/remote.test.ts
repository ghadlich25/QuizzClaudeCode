import { describe, expect, it } from 'vitest';
import { fetchGlobalLeaderboard, fromRow, isRemoteEnabled, saveRound, toRow } from './remote';
import type { RoundSummary } from '../domain/scoring';

const summary: RoundSummary = {
  score: 7,
  total: 10,
  totalTimeMs: 81_234.6,
  rank: 'practitioner',
  byLevel: {
    beginner: { correct: 4, total: 4 },
    intermediate: { correct: 2, total: 3 },
    advanced: { correct: 1, total: 3 },
  },
  byTopic: { security: { correct: 1, total: 3 } },
  weakestTopic: 'security',
};

describe('remote (Supabase)', () => {
  it('maps a round to a database row', () => {
    const row = toRow({
      nickname: 'ana',
      playedAt: '2026-12-03T12:00:00.000Z',
      summary,
      answers: [{ questionId: 'B01', userAnswer: true, status: 'correct', timeMs: 4200.7 }],
      questionsVersion: '2026-12-03',
    });
    expect(row).toEqual({
      nickname: 'ana',
      score: 7,
      total: 10,
      total_time_ms: 81_235,
      rank: 'practitioner',
      by_level: summary.byLevel,
      by_topic: summary.byTopic,
      answers: [{ questionId: 'B01', status: 'correct', timeMs: 4201 }],
      questions_version: '2026-12-03',
      played_at: '2026-12-03T12:00:00.000Z',
    });
  });

  it('maps a database row to a leaderboard entry with a normalized timestamp', () => {
    expect(
      fromRow({
        nickname: 'ana',
        score: 7,
        total_time_ms: 81_235,
        rank: 'practitioner',
        played_at: '2026-12-03T12:00:00+00:00',
      }),
    ).toEqual({
      nickname: 'ana',
      score: 7,
      totalTimeMs: 81_235,
      rank: 'practitioner',
      playedAt: '2026-12-03T12:00:00.000Z',
    });
  });

  it('is disabled and fails soft when env vars are missing', async () => {
    expect(isRemoteEnabled()).toBe(false);
    expect(await fetchGlobalLeaderboard()).toBeNull();
    expect(
      await saveRound({
        nickname: 'ana',
        playedAt: new Date().toISOString(),
        summary,
        answers: [],
        questionsVersion: 'x',
      }),
    ).toBe(false);
  });
});
