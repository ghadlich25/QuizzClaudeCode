import { strings } from '../i18n/pt-BR';

interface Props {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: Props) {
  const label = strings.question.progress(current, total);
  return (
    <div className="space-y-1">
      <p className="font-mono text-sm text-muted">{label}</p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-1.5 w-full overflow-hidden rounded bg-border"
      >
        <div
          className="h-full bg-accent transition-[width] duration-200"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
