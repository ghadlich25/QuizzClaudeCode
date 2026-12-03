import { LEVELS, TOPICS } from '../domain/types';
import type { RoundSummary } from '../domain/scoring';
import { formatDuration, formatLevelBreakdown } from '../domain/shareText';
import { TOPIC_DOC_URL } from '../domain/topicDocs';
import { strings } from '../i18n/pt-BR';
import { TallyRow } from './TallyRow';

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
    <section className="space-y-10" aria-labelledby="result-title">
      <header className="space-y-4">
        <p className="prompt">{strings.result.command}</p>
        <h1 id="result-title" className="sr-only">
          {strings.result.title}
        </h1>
        <p className="display text-[clamp(2.1rem,8.5vw,4.2rem)] text-accent">{rank.title}</p>
        <p className="text-lg">{rank.description}</p>
        <p className="font-mono" data-testid="score">
          <span className="sr-only">{strings.result.score(summary.score, summary.total)}. </span>
          <span aria-hidden="true">
            {strings.result.scoreAndTime(
              summary.score,
              summary.total,
              formatDuration(summary.totalTimeMs),
            )}
          </span>
        </p>
      </header>

      <section aria-labelledby="by-level" className="space-y-2">
        <h2 id="by-level" className="font-mono text-sm font-semibold text-muted">
          {strings.result.byLevel}
        </h2>
        <p className="sr-only">{formatLevelBreakdown(summary)}</p>
        <ul className="banded max-w-xl">
          {LEVELS.map((level) => (
            <TallyRow key={level} label={strings.levels[level]} tally={summary.byLevel[level]} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="by-topic" className="space-y-2">
        <h2 id="by-topic" className="font-mono text-sm font-semibold text-muted">
          {strings.result.byTopic}
        </h2>
        <ul className="banded max-w-xl">
          {TOPICS.filter((topic) => summary.byTopic[topic]).map((topic) => (
            <TallyRow key={topic} label={strings.topics[topic]} tally={summary.byTopic[topic]!} />
          ))}
        </ul>
        <p className="max-w-xl pt-2">
          {weakest ? (
            <>
              {strings.result.nextTopic}{' '}
              <a
                href={TOPIC_DOC_URL[weakest]}
                target="_blank"
                rel="noopener noreferrer"
                className="doc-link"
              >
                {strings.topics[weakest]} ↗
                <span className="sr-only"> {strings.feedback.opensInNewTab}</span>
              </a>
            </>
          ) : (
            strings.result.perfect
          )}
        </p>
      </section>

      <div className="flex max-w-xl flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="btn-primary flex-1 whitespace-nowrap"
            onClick={onRestart}
          >
            {strings.result.playAgain}
          </button>
          <button type="button" className="btn-secondary flex-1 whitespace-nowrap" onClick={onCopy}>
            {strings.result.copy}
          </button>
          {canShare && (
            <button
              type="button"
              className="btn-secondary flex-1 whitespace-nowrap"
              onClick={onShare}
            >
              {strings.result.share}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-x-6">
          <button type="button" className="btn-quiet" onClick={onReview}>
            {strings.result.review}
          </button>
          <button type="button" className="btn-quiet" onClick={onLeaderboard}>
            {strings.result.leaderboard}
          </button>
        </div>
      </div>
    </section>
  );
}
