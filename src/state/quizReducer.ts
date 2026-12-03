import type { AnsweredQuestion, Question } from '../domain/types';

export const QUESTION_TIME_MS = 30_000;

export type Screen = 'home' | 'question' | 'result' | 'review' | 'leaderboard';
export type QuestionPhase = 'awaiting' | 'feedback';

export interface QuizState {
  screen: Screen;
  /** Screen to return to on BACK (from review/leaderboard). */
  previousScreen: Screen;
  nickname: string;
  round: Question[];
  index: number;
  answers: AnsweredQuestion[];
  phase: QuestionPhase;
  questionStartedAt: number;
  /** Time limit per question for the current round. */
  questionTimeMs: number;
  /** Increments on every finished round so screens can react once per round. */
  roundId: number;
}

export type QuizAction =
  | { type: 'START'; nickname: string; round: Question[]; now: number; questionTimeMs?: number }
  | { type: 'ANSWER'; value: boolean; now: number }
  | { type: 'TIMEOUT' }
  | { type: 'NEXT'; now: number }
  | { type: 'REVIEW' }
  | { type: 'LEADERBOARD' }
  | { type: 'BACK' }
  | { type: 'RESTART' };

export const initialState: QuizState = {
  screen: 'home',
  previousScreen: 'home',
  nickname: '',
  round: [],
  index: 0,
  answers: [],
  phase: 'awaiting',
  questionStartedAt: 0,
  questionTimeMs: QUESTION_TIME_MS,
  roundId: 0,
};

export function currentQuestion(state: QuizState): Question | undefined {
  return state.round[state.index];
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'START':
      if (action.round.length === 0) return state;
      return {
        ...state,
        screen: 'question',
        nickname: action.nickname,
        round: action.round,
        index: 0,
        answers: [],
        phase: 'awaiting',
        questionStartedAt: action.now,
        questionTimeMs: action.questionTimeMs ?? QUESTION_TIME_MS,
      };

    case 'ANSWER':
    case 'TIMEOUT': {
      const question = currentQuestion(state);
      // RN-01: an answered question cannot change.
      if (state.screen !== 'question' || state.phase !== 'awaiting' || !question) return state;
      const limit = state.questionTimeMs;
      // An answer that arrives after the deadline (the timeout tick may lag, e.g. in a
      // throttled background tab) still counts as a timeout (RN-02).
      const expired = action.type === 'TIMEOUT' || action.now - state.questionStartedAt >= limit;
      const answer: AnsweredQuestion = expired
        ? {
            questionId: question.id,
            userAnswer: null,
            status: 'timeout',
            timeMs: limit,
          }
        : {
            questionId: question.id,
            userAnswer: action.value,
            status: action.value === question.answer ? 'correct' : 'wrong',
            timeMs: Math.max(0, action.now - state.questionStartedAt),
          };
      return { ...state, answers: [...state.answers, answer], phase: 'feedback' };
    }

    case 'NEXT': {
      if (state.screen !== 'question' || state.phase !== 'feedback') return state;
      const isLast = state.index >= state.round.length - 1;
      if (isLast) {
        return { ...state, screen: 'result', roundId: state.roundId + 1 };
      }
      return {
        ...state,
        index: state.index + 1,
        phase: 'awaiting',
        questionStartedAt: action.now,
      };
    }

    case 'REVIEW':
      if (state.screen !== 'result' || state.answers.length === 0) return state;
      return { ...state, screen: 'review', previousScreen: state.screen };

    case 'LEADERBOARD':
      if (state.screen !== 'home' && state.screen !== 'result') return state;
      return { ...state, screen: 'leaderboard', previousScreen: state.screen };

    case 'BACK':
      if (state.screen !== 'review' && state.screen !== 'leaderboard') return state;
      return { ...state, screen: state.previousScreen };

    case 'RESTART':
      return { ...initialState, nickname: state.nickname, roundId: state.roundId };

    default:
      return state;
  }
}
