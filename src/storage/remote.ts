import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { RoundSummary } from '../domain/scoring';
import { RANKS, type AnsweredQuestion, type LeaderboardEntry } from '../domain/types';
import { LEADERBOARD_SIZE } from './leaderboard';

/**
 * Optional Supabase persistence. Everything here fails soft: when the env vars are
 * missing or the network/database fails, callers get `false`/`null` and the app keeps
 * working with the browser-only leaderboard.
 */

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export function isRemoteEnabled(): boolean {
  return Boolean(url && key);
}

let clientPromise: Promise<SupabaseClient> | null = null;

/** Loads supabase-js lazily so it stays out of the initial bundle. */
function getClient(): Promise<SupabaseClient> | null {
  if (!url || !key) return null;
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
  );
  return clientPromise;
}

export interface RoundRecord {
  nickname: string;
  playedAt: string;
  summary: RoundSummary;
  answers: AnsweredQuestion[];
  questionsVersion: string;
}

export function toRow(record: RoundRecord) {
  const { summary } = record;
  return {
    nickname: record.nickname,
    score: summary.score,
    total: summary.total,
    total_time_ms: Math.round(summary.totalTimeMs),
    rank: summary.rank,
    by_level: summary.byLevel,
    by_topic: summary.byTopic,
    answers: record.answers.map(({ questionId, status, timeMs }) => ({
      questionId,
      status,
      timeMs: Math.round(timeMs),
    })),
    questions_version: record.questionsVersion,
    played_at: record.playedAt,
  };
}

export async function saveRound(record: RoundRecord): Promise<boolean> {
  try {
    const client = await getClient();
    if (!client) return false;
    const { error } = await client.from('rounds').insert(toRow(record));
    return !error;
  } catch {
    return false;
  }
}

const RowSchema = z.object({
  nickname: z.string(),
  score: z.number(),
  total_time_ms: z.number(),
  rank: z.enum(RANKS),
  played_at: z.string(),
});

export function fromRow(row: z.infer<typeof RowSchema>): LeaderboardEntry {
  return {
    nickname: row.nickname,
    score: row.score,
    totalTimeMs: row.total_time_ms,
    rank: row.rank,
    playedAt: new Date(row.played_at).toISOString(),
  };
}

/** Global top 10, or null when Supabase is not configured or unreachable. */
export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[] | null> {
  try {
    const client = await getClient();
    if (!client) return null;
    const { data, error } = await client
      .from('rounds')
      .select('nickname, score, total_time_ms, rank, played_at')
      .order('score', { ascending: false })
      .order('total_time_ms', { ascending: true })
      .order('played_at', { ascending: true })
      .limit(LEADERBOARD_SIZE);
    if (error) return null;
    const parsed = z.array(RowSchema).safeParse(data);
    return parsed.success ? parsed.data.map(fromRow) : null;
  } catch {
    return null;
  }
}
