import type { AnswerStatus } from '../domain/types';
import { strings } from '../i18n/pt-BR';

const CELL_STYLE: Record<AnswerStatus | 'current' | 'pending', string> = {
  correct: 'bg-success',
  wrong: 'bg-error',
  timeout: 'bg-warning',
  current: 'bg-accent',
  pending: 'bg-border',
};

interface Props {
  current: number;
  total: number;
  /** Status of every question already answered, in order. */
  statuses: AnswerStatus[];
}

/** One cell per question, colored by its outcome, so progress also shows how the round is going. */
export function ProgressBar({ current, total, statuses }: Props) {
  const label = strings.question.progress(current, total);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      className="flex gap-1"
    >
      {Array.from({ length: total }, (_, i) => {
        const kind = statuses[i] ?? (i === current - 1 ? 'current' : 'pending');
        return <span key={i} className={`h-2 flex-1 rounded-[1px] ${CELL_STYLE[kind]}`} />;
      })}
    </div>
  );
}
