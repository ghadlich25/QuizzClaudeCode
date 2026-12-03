import { useState } from 'react';
import type { AnsweredQuestion, Question } from '../domain/types';
import { strings } from '../i18n/pt-BR';

type Filter = 'all' | 'wrong';

const STATUS_STYLE = {
  correct: { text: 'text-success', rule: 'border-success', mark: '✓' },
  wrong: { text: 'text-error', rule: 'border-error', mark: '✗' },
  timeout: { text: 'text-warning', rule: 'border-warning', mark: '⏱' },
} as const;

interface Props {
  round: Question[];
  answers: AnsweredQuestion[];
  onBack: () => void;
}

const answerLabel = (value: boolean | null) =>
  value === null ? strings.review.noAnswer : value ? strings.question.true : strings.question.false;

export function ReviewScreen({ round, answers, onBack }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const items = round
    .map((question, index) => ({ question, index, answer: byId.get(question.id) }))
    .filter(({ answer }) => filter === 'all' || answer?.status !== 'correct');

  const filterButton = (value: Filter, label: string) => (
    <button
      type="button"
      className={filter === value ? 'btn-primary' : 'btn-secondary'}
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
    >
      {label}
    </button>
  );

  return (
    <section className="space-y-8" aria-labelledby="review-title">
      <header className="space-y-4">
        <p className="prompt">{strings.review.command}</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 id="review-title" className="display text-[clamp(1.9rem,7vw,3rem)]">
            {strings.review.title}
          </h1>
          <div role="group" aria-label={strings.review.filterLabel} className="flex gap-2">
            {filterButton('all', strings.review.filterAll)}
            {filterButton('wrong', strings.review.filterWrong)}
          </div>
        </div>
      </header>

      {items.length === 0 && <p className="text-muted">{strings.review.noMistakes}</p>}

      <ol className="space-y-8">
        {items.map(({ question, index, answer }) => {
          const status = answer?.status ?? 'timeout';
          const style = STATUS_STYLE[status];
          return (
            <li
              key={question.id}
              className={`space-y-3 border-l-4 pl-5 ${style.rule}`}
              data-testid="review-item"
            >
              <p className="prompt">
                <span className="text-fg">#{index + 1}</span> {strings.question.flagLevel}=
                {strings.levels[question.level]} {strings.question.flagTopic}=&quot;
                {strings.topics[question.topic]}&quot;
              </p>
              <p className="font-mono font-medium leading-snug" style={{ fontStretch: '93.75%' }}>
                {question.statement}
              </p>
              <p className="font-mono text-sm">
                <strong className={style.text}>
                  <span aria-hidden="true">{style.mark} </span>
                  {strings.status[status]}
                </strong>
                <span className="text-muted">
                  {' — '}
                  {strings.review.yourAnswer.toLowerCase()}{' '}
                  {answerLabel(answer?.userAnswer ?? null)},{' '}
                  {strings.review.correctAnswer.toLowerCase()} {answerLabel(question.answer)}
                </span>
              </p>
              <p className="max-w-[62ch] leading-relaxed">{question.explanation}</p>
              <a
                href={question.docUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="doc-link"
              >
                {strings.feedback.learnMore} ↗
                <span className="sr-only"> {strings.feedback.opensInNewTab}</span>
              </a>
            </li>
          );
        })}
      </ol>

      <button type="button" className="btn-secondary" onClick={onBack}>
        {strings.review.back}
      </button>
    </section>
  );
}
