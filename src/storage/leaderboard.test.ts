import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LeaderboardEntry } from '../domain/types';
import { addEntry, clearLeaderboard, loadLeaderboard, sortAndTrim } from './leaderboard';
import { isStorageAvailable, STORAGE_KEYS } from './safeStorage';

const entry = (overrides: Partial<LeaderboardEntry>): LeaderboardEntry => ({
  nickname: 'ana',
  score: 5,
  totalTimeMs: 60_000,
  rank: 'practitioner',
  playedAt: '2026-12-01T10:00:00.000Z',
  ...overrides,
});

describe('leaderboard', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sorts by score desc, then time asc, then date asc', () => {
    const sorted = sortAndTrim([
      entry({ nickname: 'slow', score: 8, totalTimeMs: 90_000 }),
      entry({ nickname: 'low', score: 3 }),
      entry({ nickname: 'fast', score: 8, totalTimeMs: 50_000 }),
      entry({ nickname: 'later', score: 8, totalTimeMs: 50_000, playedAt: '2026-12-02T00:00:00Z' }),
    ]);
    expect(sorted.map((e) => e.nickname)).toEqual(['fast', 'later', 'slow', 'low']);
  });

  it('keeps only the top 10', () => {
    for (let i = 0; i < 12; i++) addEntry(entry({ nickname: `p${i}`, score: i % 11 }));
    const board = loadLeaderboard();
    expect(board).toHaveLength(10);
    expect(board[0]?.score).toBe(10);
  });

  it('reports where the new entry landed', () => {
    addEntry(entry({ score: 9 }));
    expect(addEntry(entry({ nickname: 'top', score: 10 })).insertedIndex).toBe(0);
    for (let i = 0; i < 10; i++) addEntry(entry({ score: 9 }));
    expect(addEntry(entry({ nickname: 'out', score: 0 })).insertedIndex).toBe(-1);
  });

  it('returns an empty list for corrupted JSON or invalid data', () => {
    window.localStorage.setItem(STORAGE_KEYS.leaderboard, '{not json');
    expect(loadLeaderboard()).toEqual([]);
    window.localStorage.setItem(STORAGE_KEYS.leaderboard, JSON.stringify([{ foo: 1 }]));
    expect(loadLeaderboard()).toEqual([]);
  });

  it('drops only invalid entries and keeps the valid ones', () => {
    const good = entry({ nickname: 'good', score: 7 });
    window.localStorage.setItem(
      STORAGE_KEYS.leaderboard,
      JSON.stringify([good, { nickname: 'bad', score: 'x' }]),
    );
    expect(loadLeaderboard()).toEqual([good]);
    addEntry(entry({ nickname: 'new', score: 3 }));
    expect(loadLeaderboard().map((e) => e.nickname)).toEqual(['good', 'new']);
  });

  it('clears the leaderboard', () => {
    addEntry(entry({}));
    clearLeaderboard();
    expect(loadLeaderboard()).toEqual([]);
  });

  it('does not throw when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(isStorageAvailable()).toBe(false);
    expect(loadLeaderboard()).toEqual([]);
    expect(() => addEntry(entry({}))).not.toThrow();
  });
});
