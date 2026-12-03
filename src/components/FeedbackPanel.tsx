import { useEffect, useRef } from 'react';
import type { AnsweredQuestion, Question } from '../domain/types';
import { strings } from '../i18n/pt-BR';

const STATUS_STYLE = {
  correct: { text: 'text-success', rule: 'border-success' },
  wrong: { text: 'text-error', rule: 'border-error' },
  timeout: { text: 'text-warning', rule: 'border-warning' },
} as const;

interface Props {
  question: Question;
  answer: AnsweredQuestion;
  isLast: boolean;
  onNext: () => void;
}

export function FeedbackPanel({ question, answer, isLast, onNext }: Props) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const style = STATUS_STYLE[answer.status];

  useEffect(() => {
    nextRef.current?.focus();
  }, []);

  return (
    <div className={`print-in space-y-4 border-l-4 pl-5 ${style.rule}`} data-testid="feedback">
      <p className="font-mono">
        <strong className={`text-lg ${style.text}`}>{strings.feedback[answer.status]}</strong>{' '}
        <span className="text-muted">
          {strings.feedback.correctAnswerPrefix}{' '}
          <strong className="text-fg">
            {question.answer
              ? strings.feedback.correctAnswerTrue
              : strings.feedback.correctAnswerFalse}
          </strong>
          .
        </span>
      </p>
      <p className="max-w-[62ch] text-[1.05rem] leading-relaxed">{question.explanation}</p>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <a href={question.docUrl} target="_blank" rel="noopener noreferrer" className="doc-link">
          {strings.feedback.learnMore} ↗
          <span className="sr-only"> {strings.feedback.opensInNewTab}</span>
        </a>
        <button ref={nextRef} type="button" className="btn-primary px-6" onClick={onNext}>
          {isLast ? strings.feedback.seeResult : strings.feedback.next}
          <span className="key" aria-hidden="true">
            ⏎
          </span>
        </button>
      </div>
    </div>
  );
}
