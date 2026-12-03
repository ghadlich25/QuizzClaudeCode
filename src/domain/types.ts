export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type Level = (typeof LEVELS)[number];

export const TOPICS = ['concepts', 'daily-use', 'extensibility', 'security'] as const;
export type Topic = (typeof TOPICS)[number];

export interface Question {
  id: string;
  level: Level;
  topic: Topic;
  statement: string;
  answer: boolean;
  explanation: string;
  docUrl: string;
}

export interface QuestionBank {
  version: number;
  updatedAt: string;
  questions: Question[];
}

export type AnswerStatus = 'correct' | 'wrong' | 'timeout';

export interface AnsweredQuestion {
  questionId: string;
  userAnswer: boolean | null;
  status: AnswerStatus;
  timeMs: number;
}

export const RANKS = ['explorer', 'practitioner', 'specialist', 'master'] as const;
export type Rank = (typeof RANKS)[number];

export interface LeaderboardEntry {
  nickname: string;
  score: number;
  totalTimeMs: number;
  rank: Rank;
  playedAt: string;
}
