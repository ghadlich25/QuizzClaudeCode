import { useEffect, useRef } from 'react';
import type { AnsweredQuestion, Question } from '../domain/types';
import { strings } from '../i18n/pt-BR';

const STATUS_STYLE = {
  correct: 'text-success',
  wrong: 'text-error',
  timeout: 'text-warning',
} as const;

interface Props {
  question: Question;
  answer: AnsweredQuestion;
  isLast: boolean;
  onNext: () => void;
}

export function FeedbackPanel({ question, answer, isLast, onNext }: Props) {
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    nextRef.current?.focus();
  }, []);

  return (
    <div className="fade-in card space-y-3" data-testid="feedback">
      <p className={`font-mono text-lg font-bold ${STATUS_STYLE[answer.status]}`}>
        {strings.feedback[answer.status]}
      </p>
      <p>
        {strings.feedback.correctAnswerPrefix}{' '}
        <strong>
          {question.answer
            ? strings.feedback.correctAnswerTrue
            : strings.feedback.correctAnswerFalse}
        </strong>
        .
      </p>
      <p className="text-sm leading-relaxed">{question.explanation}</p>
      <a
        href={question.docUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block text-sm font-semibold text-accent underline underline-offset-2"
      >
        {strings.feedback.learnMore} ↗
        <span className="sr-only"> {strings.feedback.opensInNewTab}</span>
      </a>
      <div>
        <button
          ref={nextRef}
          type="button"
          className="btn-primary w-full sm:w-auto"
          onClick={onNext}
        >
          {isLast ? strings.feedback.seeResult : strings.feedback.next}
        </button>
      </div>
    </div>
  );
}
