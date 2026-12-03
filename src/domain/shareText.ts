import { strings } from '../i18n/pt-BR';
import { LEVELS } from './types';
import type { RoundSummary } from './scoring';

/** Formats milliseconds as "2m14s" (or "45s" under a minute). */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m${String(seconds).padStart(2, '0')}s`;
}

export function formatLevelBreakdown(summary: RoundSummary): string {
  return LEVELS.map(
    (level) =>
      `${strings.levels[level]} ${summary.byLevel[level].correct}/${summary.byLevel[level].total}`,
  ).join(' · ');
}

export function buildShareText(summary: RoundSummary, appUrl: string): string {
  return [
    `🧠 ${strings.appTitle} — ${summary.score}/${summary.total} (${strings.ranks[summary.rank].title})`,
    formatLevelBreakdown(summary),
    `⏱ ${formatDuration(summary.totalTimeMs)}`,
    `${strings.share.playToo} ${appUrl}`,
  ].join('\n');
}
