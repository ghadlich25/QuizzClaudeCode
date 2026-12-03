import type { LeaderboardEntry } from '../domain/types';
import { formatDuration } from '../domain/shareText';
import { strings } from '../i18n/pt-BR';

interface Props {
  entries: LeaderboardEntry[];
  highlight: LeaderboardEntry | null;
  storageAvailable: boolean;
  onClear: () => void;
  onBack: () => void;
}

const sameEntry = (a: LeaderboardEntry, b: LeaderboardEntry | null) =>
  b !== null && a.playedAt === b.playedAt && a.nickname === b.nickname && a.score === b.score;

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });

export function LeaderboardScreen({
  entries,
  highlight,
  storageAvailable,
  onClear,
  onBack,
}: Props) {
  const handleClear = () => {
    if (window.confirm(strings.leaderboard.confirmClear)) onClear();
  };

  return (
    <section className="fade-in space-y-5" aria-labelledby="leaderboard-title">
      <h1 id="leaderboard-title" className="font-mono text-2xl font-bold">
        {strings.leaderboard.title}
      </h1>
      <p className="text-sm text-muted">{strings.leaderboard.localOnly}</p>
      {!storageAvailable && (
        <p role="note" className="rounded-md border border-warning px-3 py-2 text-sm text-warning">
          {strings.leaderboard.unavailable}
        </p>
      )}

      {entries.length === 0 ? (
        <p className="card text-muted">{strings.leaderboard.empty}</p>
      ) : (
        <div className="card overflow-x-auto p-0 sm:p-0">
          <table className="w-full text-left text-sm">
            <thead className="font-mono text-xs text-muted">
              <tr>
                <th scope="col" className="px-3 py-2">
                  {strings.leaderboard.position}
                </th>
                <th scope="col" className="px-3 py-2">
                  {strings.leaderboard.nickname}
                </th>
                <th scope="col" className="px-3 py-2">
                  {strings.leaderboard.score}
                </th>
                <th scope="col" className="px-3 py-2">
                  {strings.leaderboard.time}
                </th>
                <th scope="col" className="hidden px-3 py-2 sm:table-cell">
                  {strings.leaderboard.rank}
                </th>
                <th scope="col" className="hidden px-3 py-2 sm:table-cell">
                  {strings.leaderboard.date}
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => {
                const mine = sameEntry(entry, highlight);
                return (
                  <tr
                    key={`${entry.playedAt}-${i}`}
                    className={`border-t border-border ${mine ? 'bg-accent/10 font-semibold' : ''}`}
                    aria-current={mine ? 'true' : undefined}
                  >
                    <td className="px-3 py-2 font-mono">{i + 1}</td>
                    <td className="max-w-[10rem] truncate px-3 py-2">
                      {entry.nickname}
                      {mine && <span className="ml-1 text-accent">{strings.leaderboard.you}</span>}
                    </td>
                    <td className="px-3 py-2 font-mono">{entry.score}</td>
                    <td className="px-3 py-2 font-mono">{formatDuration(entry.totalTimeMs)}</td>
                    <td className="hidden px-3 py-2 sm:table-cell">
                      {strings.ranks[entry.rank].title}
                    </td>
                    <td className="hidden px-3 py-2 sm:table-cell">
                      {dateFormatter.format(new Date(entry.playedAt))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-secondary" onClick={onBack}>
          {strings.leaderboard.back}
        </button>
        {entries.length > 0 && (
          <button type="button" className="btn-secondary text-error" onClick={handleClear}>
            {strings.leaderboard.clear}
          </button>
        )}
      </div>
    </section>
  );
}
