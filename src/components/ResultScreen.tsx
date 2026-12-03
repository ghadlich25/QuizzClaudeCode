import { LEVELS, TOPICS } from '../domain/types';
import type { RoundSummary } from '../domain/scoring';
import { formatDuration } from '../domain/shareText';
import { TOPIC_DOC_URL } from '../domain/topicDocs';
import { strings } from '../i18n/pt-BR';

interface Props {
  summary: RoundSummary;
  canShare: boolean;
  onReview: () => void;
  onCopy: () => void;
  onShare: () => void;
  onLeaderboard: () => void;
  onRestart: () => void;
}

export function ResultScreen({
  summary,
  canShare,
  onReview,
  onCopy,
  onShare,
  onLeaderboard,
  onRestart,
}: Props) {
  const rank = strings.ranks[summary.rank];
  const weakest = summary.weakestTopic;

  return (
    <section className="fade-in space-y-5" aria-labelledby="result-title">
      <h1 id="result-title" className="font-mono text-2xl font-bold">
        {strings.result.title}
      </h1>

      <div className="card space-y-2">
        <p className="font-mono text-xl" data-testid="score">
          {strings.result.score(summary.score, summary.total)}
        </p>
        <p className="text-sm text-muted">
          {strings.result.totalTime}:{' '}
          <span className="font-mono text-fg">{formatDuration(summary.totalTimeMs)}</span>
        </p>
        <p>
          <span className="text-sm text-muted">{strings.result.rankLabel}: </span>
          <strong className="font-mono text-accent">{rank.title}</strong>
          <span className="text-muted"> — {rank.description}</span>
        </p>
      </div>

      <div className="card space-y-3">
        <h2 className="font-mono text-sm font-semibold">{strings.result.byLevel}</h2>
        <p className="font-mono text-sm">
          {LEVELS.map(
            (level) =>
              `${strings.levels[level]} ${summary.byLevel[level].correct}/${summary.byLevel[level].total}`,
          ).join(' · ')}
        </p>

        <h2 className="font-mono text-sm font-semibold">{strings.result.byTopic}</h2>
        <ul className="space-y-1 text-sm">
          {TOPICS.filter((topic) => summary.byTopic[topic]).map((topic) => {
            const tally = summary.byTopic[topic]!;
            return (
              <li key={topic} className="flex justify-between gap-4">
                <span>{strings.topics[topic]}</span>
                <span className="font-mono">
                  {tally.correct}/{tally.total}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="text-sm">
          {weakest ? (
            <>
              {strings.result.nextTopic}{' '}
              <a
                href={TOPIC_DOC_URL[weakest]}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent underline underline-offset-2"
              >
                {strings.topics[weakest]} ↗
                <span className="sr-only"> {strings.feedback.opensInNewTab}</span>
              </a>
            </>
          ) : (
            strings.result.perfect
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button type="button" className="btn-secondary" onClick={onReview}>
          {strings.result.review}
        </button>
        <button type="button" className="btn-secondary" onClick={onCopy}>
          {strings.result.copy}
        </button>
        {canShare && (
          <button type="button" className="btn-secondary" onClick={onShare}>
            {strings.result.share}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onLeaderboard}>
          {strings.result.leaderboard}
        </button>
        <button type="button" className="btn-primary sm:col-span-2" onClick={onRestart}>
          {strings.result.playAgain}
        </button>
      </div>
    </section>
  );
}
