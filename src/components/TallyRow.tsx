import type { Tally } from '../domain/scoring';

interface Props {
  label: string;
  tally: Tally;
}

/** A report row: one block per question, filled for each correct answer. */
export function TallyRow({ label, tally }: Props) {
  return (
    <li className="grid grid-cols-[1fr_auto_3.5ch] items-center gap-4 px-3 py-2">
      <span>{label}</span>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: tally.total }, (_, i) => (
          <span
            key={i}
            className={`h-4 w-4 sm:h-5 sm:w-5 ${i < tally.correct ? 'bg-accent' : 'border-2 border-border'}`}
          />
        ))}
      </span>
      <span className="text-right font-mono text-sm tabular-nums">
        {tally.correct}/{tally.total}
      </span>
    </li>
  );
}
