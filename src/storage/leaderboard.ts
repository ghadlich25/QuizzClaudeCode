import { z } from 'zod';
import { RANKS, type LeaderboardEntry } from '../domain/types';
import { readJson, removeKey, STORAGE_KEYS, writeJson } from './safeStorage';

export const LEADERBOARD_SIZE = 10;

const EntrySchema = z.object({
  nickname: z.string(),
  score: z.number().int().min(0),
  totalTimeMs: z.number().min(0),
  rank: z.enum(RANKS),
  playedAt: z.string(),
});

export function compareEntries(a: LeaderboardEntry, b: LeaderboardEntry): number {
  return b.score - a.score || a.totalTimeMs - b.totalTimeMs || a.playedAt.localeCompare(b.playedAt);
}

export function sortAndTrim(entries: readonly LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort(compareEntries).slice(0, LEADERBOARD_SIZE);
}

/** Returns the stored top 10; corrupted JSON yields an empty list and invalid entries are dropped. */
export function loadLeaderboard(): LeaderboardEntry[] {
  const raw = readJson(STORAGE_KEYS.leaderboard);
  if (!Array.isArray(raw)) return [];
  // Validate entry by entry so one bad record does not wipe the whole leaderboard.
  const valid = raw.flatMap((item) => {
    const parsed = EntrySchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
  return sortAndTrim(valid);
}

/** Adds an entry and returns the new top 10 plus the entry index (-1 if it did not make it). */
export function addEntry(entry: LeaderboardEntry): {
  entries: LeaderboardEntry[];
  insertedIndex: number;
} {
  const entries = sortAndTrim([...loadLeaderboard(), entry]);
  writeJson(STORAGE_KEYS.leaderboard, entries);
  return { entries, insertedIndex: entries.indexOf(entry) };
}

export function clearLeaderboard(): void {
  removeKey(STORAGE_KEYS.leaderboard);
}
