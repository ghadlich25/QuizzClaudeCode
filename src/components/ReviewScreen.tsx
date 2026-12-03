import { useState } from 'react';
import type { AnsweredQuestion, Question } from '../domain/types';
import { strings } from '../i18n/pt-BR';
import { Badge } from './Badge';

type Filter = 'all' | 'wrong';

const STATUS_STYLE = {
  correct: 'text-success',
  wrong: 'text-error',
  timeout: 'text-warning',
} as const;

const STATUS_ICON = { correct: '✅', wrong: '❌', timeout: '⏱' } as const;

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
    <section className="fade-in space-y-5" aria-labelledby="review-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="review-title" className="font-mono text-2xl font-bold">
          {strings.review.title}
        </h1>
        <div role="group" aria-label={strings.review.filterLabel} className="flex gap-2">
          {filterButton('all', strings.review.filterAll)}
          {filterButton('wrong', strings.review.filterWrong)}
        </div>
      </div>

      {items.length === 0 && <p className="card text-muted">{strings.review.noMistakes}</p>}

      <ol className="space-y-3">
        {items.map(({ question, index, answer }) => {
          const status = answer?.status ?? 'timeout';
          return (
            <li key={question.id} className="card space-y-2" data-testid="review-item">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm text-muted">#{index + 1}</span>
                <Badge>{strings.levels[question.level]}</Badge>
                <Badge>{strings.topics[question.topic]}</Badge>
                <span className={`ml-auto font-mono text-sm font-semibold ${STATUS_STYLE[status]}`}>
                  {STATUS_ICON[status]} {strings.status[status]}
                </span>
              </div>
              <p className="font-mono">
                <span aria-hidden="true" className="mr-2 text-accent">
                  &gt;
                </span>
                {question.statement}
              </p>
              <p className="text-sm">
                {strings.review.yourAnswer}{' '}
                <strong>{answerLabel(answer?.userAnswer ?? null)}</strong> ·{' '}
                {strings.review.correctAnswer} <strong>{answerLabel(question.answer)}</strong>
              </p>
              <p className="text-sm text-muted">{question.explanation}</p>
              <a
                href={question.docUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-semibold text-accent underline underline-offset-2"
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
