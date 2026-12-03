import { useCallback, useEffect, useRef } from 'react';
import type { AnsweredQuestion, AnswerStatus, Question } from '../domain/types';
import { useCountdown } from '../hooks/useCountdown';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { strings } from '../i18n/pt-BR';
import type { QuestionPhase } from '../state/quizReducer';
import { FeedbackPanel } from './FeedbackPanel';
import { ProgressBar } from './ProgressBar';
import { TimerBar } from './TimerBar';

interface Props {
  question: Question;
  index: number;
  total: number;
  phase: QuestionPhase;
  answer: AnsweredQuestion | undefined;
  statuses: AnswerStatus[];
  durationMs: number;
  onAnswer: (value: boolean) => void;
  onTimeout: () => void;
  onNext: () => void;
}

export function QuestionScreen({
  question,
  index,
  total,
  phase,
  answer,
  statuses,
  durationMs,
  onAnswer,
  onTimeout,
  onNext,
}: Props) {
  const awaiting = phase === 'awaiting';
  const remainingMs = useCountdown({
    durationMs,
    running: awaiting,
    resetKey: index,
    onExpire: onTimeout,
  });

  const statementRef = useRef<HTMLDivElement>(null);

  // Keep keyboard/screen reader focus on the new statement instead of falling back to <body>.
  useEffect(() => {
    statementRef.current?.focus();
  }, [index]);

  const answerTrue = useCallback(() => onAnswer(true), [onAnswer]);
  const answerFalse = useCallback(() => onAnswer(false), [onAnswer]);

  useKeyboardShortcuts(
    { v: answerTrue, arrowleft: answerTrue, f: answerFalse, arrowright: answerFalse },
    awaiting,
  );
  useKeyboardShortcuts({ enter: onNext }, !awaiting);

  const isLast = index === total - 1;
  const selected = answer?.userAnswer;

  const choiceClass = (value: boolean) => {
    const base =
      'btn min-h-[64px] min-w-0 flex-1 justify-center px-3 text-base sm:justify-between sm:px-5 sm:text-lg disabled:opacity-100';
    if (awaiting)
      return `${base} border-fg/80 bg-surface text-fg hover:border-accent hover:text-accent`;
    if (question.answer === value) return `${base} border-success bg-success/10 text-fg`;
    if (selected === value) return `${base} border-error bg-error/10 text-fg line-through`;
    return `${base} border-border bg-transparent text-muted`;
  };

  return (
    <section className="space-y-7" aria-labelledby="question-statement">
      <div className="space-y-3">
        <ProgressBar current={index + 1} total={total} statuses={statuses} />
        <p className="prompt flex flex-wrap gap-x-[1ch]">
          <span className="whitespace-nowrap text-fg">
            {strings.question.progress(index + 1, total)}
          </span>
          <span className="whitespace-nowrap">
            {strings.question.flagLevel}=
            <span className="text-fg">{strings.levels[question.level]}</span>
          </span>
          <span className="whitespace-nowrap">
            {strings.question.flagTopic}=
            <span className="text-fg">&quot;{strings.topics[question.topic]}&quot;</span>
          </span>
        </p>
      </div>

      <div key={question.id} ref={statementRef} tabIndex={-1} className="outline-none">
        <p
          id="question-statement"
          className="font-mono text-[clamp(1.2rem,4.2vw,1.65rem)] font-medium leading-snug"
          style={{ fontStretch: '93.75%' }}
        >
          <span aria-hidden="true" className="mr-3 text-accent">
            &gt;
          </span>
          {question.statement}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex gap-3">
          <button
            type="button"
            className={choiceClass(true)}
            disabled={!awaiting}
            aria-pressed={selected === true}
            onClick={answerTrue}
          >
            {strings.question.true}
            <span className="key hidden sm:inline-flex" aria-hidden="true">
              V
            </span>
          </button>
          <button
            type="button"
            className={choiceClass(false)}
            disabled={!awaiting}
            aria-pressed={selected === false}
            onClick={answerFalse}
          >
            {strings.question.false}
            <span className="key hidden sm:inline-flex" aria-hidden="true">
              F
            </span>
          </button>
        </div>
        {awaiting && <TimerBar remainingMs={remainingMs} durationMs={durationMs} />}
      </div>

      <div aria-live="polite">
        {!awaiting && answer && (
          <FeedbackPanel question={question} answer={answer} isLast={isLast} onNext={onNext} />
        )}
      </div>
    </section>
  );
}
