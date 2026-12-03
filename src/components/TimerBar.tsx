import { strings } from '../i18n/pt-BR';

export const TIMER_WARNING_SECONDS = 10;

interface Props {
  remainingMs: number;
  durationMs: number;
}

export function TimerBar({ remainingMs, durationMs }: Props) {
  const seconds = Math.ceil(remainingMs / 1000);
  const warning = seconds <= TIMER_WARNING_SECONDS;
  // Announce only at 10s and 0s to avoid a noisy screen reader.
  const announcement =
    seconds === 0
      ? strings.question.timerAnnounce0
      : warning
        ? strings.question.timerAnnounce10
        : '';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between font-mono text-sm">
        <span className="text-muted">{strings.question.timerLabel}</span>
        <span
          className={warning ? 'font-bold text-warning' : 'text-fg'}
          data-testid="timer-seconds"
        >
          {warning ? '⚠ ' : ''}
          {strings.question.secondsLeft(seconds)}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded bg-border" aria-hidden="true">
        <div
          className={`h-full ${warning ? 'bg-warning' : 'bg-accent'}`}
          style={{ width: `${Math.max(0, (remainingMs / durationMs) * 100)}%` }}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
