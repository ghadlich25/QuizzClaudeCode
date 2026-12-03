import { strings } from '../i18n/pt-BR';

export const TIMER_WARNING_SECONDS = 10;

interface Props {
  remainingMs: number;
  durationMs: number;
}

/** One cell per second: the bar is literally the seconds left. */
export function TimerBar({ remainingMs, durationMs }: Props) {
  const seconds = Math.ceil(remainingMs / 1000);
  const totalSeconds = Math.ceil(durationMs / 1000);
  const warning = seconds <= TIMER_WARNING_SECONDS;
  // Announce only at 10s and 0s to avoid a noisy screen reader.
  const announcement =
    seconds === 0
      ? strings.question.timerAnnounce0
      : warning
        ? strings.question.timerAnnounce10
        : '';

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs text-muted" aria-hidden="true">
        {strings.question.timerLabel.toLowerCase()}
      </span>
      <div className="flex flex-1 gap-[2px]" aria-hidden="true">
        {Array.from({ length: totalSeconds }, (_, i) => (
          <span
            key={i}
            className={`h-3 flex-1 ${
              i < seconds ? (warning ? 'bg-warning' : 'bg-fg/70') : 'bg-border/60'
            }`}
          />
        ))}
      </div>
      <span
        className={`w-[4.5ch] text-right font-mono text-sm tabular-nums ${
          warning ? 'font-bold text-warning' : 'text-fg'
        }`}
        data-testid="timer-seconds"
        aria-label={strings.question.timerCellsLabel(seconds)}
      >
        {strings.question.secondsLeft(seconds)}
      </span>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
