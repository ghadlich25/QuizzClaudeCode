import { describe, expect, it } from 'vitest';
import {
  initialState,
  quizReducer,
  QUESTION_TIME_MS,
  type QuizAction,
  type QuizState,
} from './quizReducer';
import { makeQuestion } from '../test/fixtures';

const round = [
  makeQuestion({ id: 'B01', answer: true }),
  makeQuestion({ id: 'B02', answer: false }),
];

const run = (actions: QuizAction[], state: QuizState = initialState) =>
  actions.reduce(quizReducer, state);

describe('quizReducer', () => {
  it('starts a round', () => {
    const s = run([{ type: 'START', nickname: 'ana', round, now: 1000 }]);
    expect(s.screen).toBe('question');
    expect(s.index).toBe(0);
    expect(s.phase).toBe('awaiting');
    expect(s.questionStartedAt).toBe(1000);
  });

  it('records a correct answer with elapsed time and shows feedback', () => {
    const s = run([
      { type: 'START', nickname: 'ana', round, now: 1000 },
      { type: 'ANSWER', value: true, now: 4500 },
    ]);
    expect(s.phase).toBe('feedback');
    expect(s.answers).toEqual([
      { questionId: 'B01', userAnswer: true, status: 'correct', timeMs: 3500 },
    ]);
  });

  it('records a wrong answer', () => {
    const s = run([
      { type: 'START', nickname: 'ana', round, now: 0 },
      { type: 'ANSWER', value: false, now: 100 },
    ]);
    expect(s.answers[0]?.status).toBe('wrong');
  });

  it('records a timeout as wrong with 30s', () => {
    const s = run([{ type: 'START', nickname: 'ana', round, now: 0 }, { type: 'TIMEOUT' }]);
    expect(s.answers[0]).toEqual({
      questionId: 'B01',
      userAnswer: null,
      status: 'timeout',
      timeMs: QUESTION_TIME_MS,
    });
  });

  it('treats an answer after the deadline as a timeout (RN-02)', () => {
    const s = run([
      { type: 'START', nickname: 'ana', round, now: 0 },
      { type: 'ANSWER', value: true, now: QUESTION_TIME_MS + 5_000 },
    ]);
    expect(s.answers[0]).toEqual({
      questionId: 'B01',
      userAnswer: null,
      status: 'timeout',
      timeMs: QUESTION_TIME_MS,
    });
  });

  it('uses the round time limit for timeouts and late answers', () => {
    const s = run([
      { type: 'START', nickname: 'ana', round, now: 0, questionTimeMs: 1_000 },
      { type: 'TIMEOUT' },
      { type: 'NEXT', now: 2_000 },
      { type: 'ANSWER', value: false, now: 3_500 },
    ]);
    expect(s.answers.map((a) => [a.status, a.timeMs])).toEqual([
      ['timeout', 1_000],
      ['timeout', 1_000],
    ]);
  });

  it('does not allow changing an answer (RN-01)', () => {
    const s = run([
      { type: 'START', nickname: 'ana', round, now: 0 },
      { type: 'ANSWER', value: true, now: 100 },
      { type: 'ANSWER', value: false, now: 200 },
      { type: 'TIMEOUT' },
    ]);
    expect(s.answers).toHaveLength(1);
    expect(s.answers[0]?.userAnswer).toBe(true);
  });

  it('ignores NEXT before answering', () => {
    const started = run([{ type: 'START', nickname: 'ana', round, now: 0 }]);
    expect(quizReducer(started, { type: 'NEXT', now: 1 })).toBe(started);
  });

  it('advances and then goes to the result after the last question', () => {
    let s = run([
      { type: 'START', nickname: 'ana', round, now: 0 },
      { type: 'ANSWER', value: true, now: 100 },
      { type: 'NEXT', now: 500 },
    ]);
    expect(s.index).toBe(1);
    expect(s.phase).toBe('awaiting');
    expect(s.questionStartedAt).toBe(500);
    s = run(
      [
        { type: 'ANSWER', value: false, now: 600 },
        { type: 'NEXT', now: 700 },
      ],
      s,
    );
    expect(s.screen).toBe('result');
    expect(s.roundId).toBe(1);
  });

  it('navigates to review/leaderboard and back', () => {
    const result = run([
      { type: 'START', nickname: 'ana', round, now: 0 },
      { type: 'TIMEOUT' },
      { type: 'NEXT', now: 1 },
      { type: 'TIMEOUT' },
      { type: 'NEXT', now: 2 },
    ]);
    expect(run([{ type: 'REVIEW' }], result).screen).toBe('review');
    expect(run([{ type: 'REVIEW' }, { type: 'BACK' }], result).screen).toBe('result');
    expect(run([{ type: 'LEADERBOARD' }, { type: 'BACK' }], result).screen).toBe('result');
    expect(run([{ type: 'LEADERBOARD' }, { type: 'BACK' }]).screen).toBe('home');
  });

  it('restarts keeping the nickname', () => {
    const s = run([{ type: 'START', nickname: 'ana', round, now: 0 }, { type: 'RESTART' }]);
    expect(s.screen).toBe('home');
    expect(s.nickname).toBe('ana');
    expect(s.answers).toEqual([]);
  });
});
