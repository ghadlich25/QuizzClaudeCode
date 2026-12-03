import { useCallback, useEffect, useRef } from 'react';
import type { AnsweredQuestion, Question } from '../domain/types';
import { useCountdown } from '../hooks/useCountdown';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { strings } from '../i18n/pt-BR';
import type { QuestionPhase } from '../state/quizReducer';
import { Badge } from './Badge';
import { FeedbackPanel } from './FeedbackPanel';
import { ProgressBar } from './ProgressBar';
import { TimerBar } from './TimerBar';

interface Props {
  question: Question;
  index: number;
  total: number;
  phase: QuestionPhase;
  answer: AnsweredQuestion | undefined;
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
    const base = 'btn flex-1 min-h-[56px] text-base';
    if (awaiting) return `${base} border-border bg-surface text-fg hover:border-accent`;
    if (question.answer === value) return `${base} border-success bg-success/10 text-fg`;
    if (selected === value) return `${base} border-error bg-error/10 text-fg`;
    return `${base} border-border bg-surface text-muted`;
  };

  return (
    <section className="space-y-5" aria-labelledby="question-statement">
      <ProgressBar current={index + 1} total={total} />
      <div className="flex flex-wrap gap-2">
        <Badge>{strings.levels[question.level]}</Badge>
        <Badge>{strings.topics[question.topic]}</Badge>
      </div>

      {awaiting && <TimerBar remainingMs={remainingMs} durationMs={durationMs} />}

      <div key={question.id} ref={statementRef} tabIndex={-1} className="fade-in card">
        <p id="question-statement" className="font-mono text-lg leading-relaxed sm:text-xl">
          <span aria-hidden="true" className="mr-2 text-accent">
            &gt;
          </span>
          {question.statement}
        </p>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          className={choiceClass(true)}
          disabled={!awaiting}
          aria-pressed={selected === true}
          onClick={answerTrue}
        >
          {strings.question.true}
        </button>
        <button
          type="button"
          className={choiceClass(false)}
          disabled={!awaiting}
          aria-pressed={selected === false}
          onClick={answerFalse}
        >
          {strings.question.false}
        </button>
      </div>
      {awaiting && (
        <p className="text-center text-xs text-muted">{strings.question.shortcutsHint}</p>
      )}

      <div aria-live="polite">
        {!awaiting && answer && (
          <FeedbackPanel question={question} answer={answer} isLast={isLast} onNext={onNext} />
        )}
      </div>
    </section>
  );
}
