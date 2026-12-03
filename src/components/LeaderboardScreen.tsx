import type { LeaderboardEntry } from '../domain/types';
import { formatDuration } from '../domain/shareText';
import { strings } from '../i18n/pt-BR';

export type LeaderboardSource = 'global' | 'local';
export type RemoteStatus = 'disabled' | 'idle' | 'loading' | 'ready' | 'failed';

interface Props {
  entries: LeaderboardEntry[];
  source: LeaderboardSource;
  remoteStatus: RemoteStatus;
  highlight: LeaderboardEntry | null;
  storageAvailable: boolean;
  onClear: () => void;
  onBack: () => void;
}

// Timestamps are compared as instants: Supabase returns them in a different ISO format.
const sameEntry = (a: LeaderboardEntry, b: LeaderboardEntry | null) =>
  b !== null &&
  new Date(a.playedAt).getTime() === new Date(b.playedAt).getTime() &&
  a.nickname === b.nickname &&
  a.score === b.score;

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });

export function LeaderboardScreen({
  entries,
  source,
  remoteStatus,
  highlight,
  storageAvailable,
  onClear,
  onBack,
}: Props) {
  const handleClear = () => {
    if (window.confirm(strings.leaderboard.confirmClear)) onClear();
  };

  return (
    <section className="space-y-8" aria-labelledby="leaderboard-title">
      <header className="space-y-4">
        <p className="prompt">{strings.leaderboard.command}</p>
        <h1 id="leaderboard-title" className="display text-[clamp(1.9rem,7vw,3rem)]">
          {strings.leaderboard.title}
        </h1>
        <p className="max-w-[52ch] text-muted" aria-live="polite">
          {remoteStatus === 'loading'
            ? strings.leaderboard.loading
            : source === 'global'
              ? strings.leaderboard.global
              : strings.leaderboard.localOnly}
        </p>
        {remoteStatus === 'failed' && (
          <p role="note" className="max-w-[52ch] border-l-4 border-warning pl-4 text-warning">
            {strings.leaderboard.globalFailed}
          </p>
        )}
        {!storageAvailable && source === 'local' && (
          <p role="note" className="max-w-[52ch] border-l-4 border-warning pl-4 text-warning">
            {strings.leaderboard.unavailable}
          </p>
        )}
      </header>

      {entries.length === 0 ? (
        <p className="max-w-[52ch] text-lg">{strings.leaderboard.empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-sm" style={{ fontStretch: '93.75%' }}>
            <thead className="text-xs text-muted">
              <tr className="border-b-2 border-fg/70">
                <th scope="col" className="w-10 px-2 py-2 sm:px-3 font-semibold">
                  {strings.leaderboard.position}
                </th>
                <th scope="col" className="px-2 py-2 sm:px-3 font-semibold">
                  {strings.leaderboard.nickname}
                </th>
                <th scope="col" className="px-2 py-2 sm:px-3 text-right font-semibold">
                  {strings.leaderboard.score}
                </th>
                <th scope="col" className="px-2 py-2 sm:px-3 text-right font-semibold">
                  {strings.leaderboard.time}
                </th>
                <th scope="col" className="hidden px-2 py-2 sm:px-3 font-semibold sm:table-cell">
                  {strings.leaderboard.rank}
                </th>
                <th
                  scope="col"
                  className="hidden px-2 py-2 sm:px-3 text-right font-semibold sm:table-cell"
                >
                  {strings.leaderboard.date}
                </th>
              </tr>
            </thead>
            <tbody className="banded">
              {entries.map((entry, i) => {
                const mine = sameEntry(entry, highlight);
                return (
                  <tr
                    key={`${entry.playedAt}-${i}`}
                    className={mine ? 'font-bold text-accent' : undefined}
                    aria-current={mine ? 'true' : undefined}
                  >
                    <td className="px-2 py-2 sm:px-3 tabular-nums">{mine ? '▶' : i + 1}</td>
                    <td className="max-w-[7.5rem] truncate sm:max-w-[12rem] px-2 py-2 sm:px-3">
                      {entry.nickname}
                      {mine && (
                        <span className="sr-only font-normal sm:not-sr-only sm:ml-2">
                          {strings.leaderboard.you}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 sm:px-3 text-right tabular-nums">{entry.score}</td>
                    <td className="px-2 py-2 sm:px-3 text-right tabular-nums">
                      {formatDuration(entry.totalTimeMs)}
                    </td>
                    <td className="hidden px-2 py-2 sm:px-3 sm:table-cell">
                      {strings.ranks[entry.rank].title}
                    </td>
                    <td className="hidden px-2 py-2 sm:px-3 text-right tabular-nums sm:table-cell">
                      {dateFormatter.format(new Date(entry.playedAt))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="btn-secondary" onClick={onBack}>
          {strings.leaderboard.back}
        </button>
        {source === 'local' && entries.length > 0 && (
          <button type="button" className="btn-quiet text-error" onClick={handleClear}>
            {strings.leaderboard.clear}
          </button>
        )}
      </div>
    </section>
  );
}
