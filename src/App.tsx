import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { buildRound } from './domain/buildRound';
import { questionBank } from './domain/questions';
import type { RandomFn } from './domain/random';
import { summarize } from './domain/scoring';
import { buildShareText } from './domain/shareText';
import type { LeaderboardEntry, Question } from './domain/types';
import { useTheme } from './hooks/useTheme';
import { strings } from './i18n/pt-BR';
import { addEntry, clearLeaderboard, loadLeaderboard } from './storage/leaderboard';
import { fetchGlobalLeaderboard, isRemoteEnabled, saveRound } from './storage/remote';
import { isStorageAvailable, readJson, STORAGE_KEYS, writeJson } from './storage/safeStorage';
import { currentQuestion, initialState, QUESTION_TIME_MS, quizReducer } from './state/quizReducer';
import { getAppUrl } from './utils/appUrl';
import { canNativeShare, copyText } from './utils/clipboard';
import { HomeScreen } from './components/HomeScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultScreen } from './components/ResultScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ThemeToggle } from './components/ThemeToggle';
import { Toast, type ToastMessage } from './components/Toast';

interface Props {
  /** Injectable for deterministic tests. */
  random?: RandomFn;
  questions?: readonly Question[];
  questionTimeMs?: number;
}

function loadNickname(): string {
  const stored = readJson(STORAGE_KEYS.nickname);
  return typeof stored === 'string' ? stored : '';
}

export default function App({
  random = Math.random,
  questions = questionBank.questions,
  questionTimeMs = QUESTION_TIME_MS,
}: Props) {
  const [state, dispatch] = useReducer(quizReducer, initialState, (s) => ({
    ...s,
    nickname: loadNickname(),
  }));
  const { theme, toggleTheme } = useTheme();
  const [storageAvailable] = useState(isStorageAvailable);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(loadLeaderboard);
  const [lastEntry, setLastEntry] = useState<LeaderboardEntry | null>(null);
  // null = not loaded / unavailable → fall back to the local leaderboard.
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [globalStatus, setGlobalStatus] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const pendingSaveRef = useRef<Promise<unknown>>(Promise.resolve());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const savedRoundRef = useRef(0);
  const mainRef = useRef<HTMLElement>(null);

  const summary = useMemo(
    () =>
      state.screen === 'result' || state.screen === 'review'
        ? summarize(state.round, state.answers)
        : null,
    [state.screen, state.round, state.answers],
  );

  // Save each finished round to the leaderboard exactly once.
  useEffect(() => {
    if (state.screen !== 'result' || !summary || savedRoundRef.current === state.roundId) return;
    savedRoundRef.current = state.roundId;
    const entry: LeaderboardEntry = {
      nickname: state.nickname,
      score: summary.score,
      totalTimeMs: summary.totalTimeMs,
      rank: summary.rank,
      playedAt: new Date().toISOString(),
    };
    setLeaderboard(addEntry(entry).entries);
    setLastEntry(entry);
    if (isRemoteEnabled()) {
      pendingSaveRef.current = saveRound({
        nickname: entry.nickname,
        playedAt: entry.playedAt,
        summary,
        answers: state.answers,
        questionsVersion: questionBank.updatedAt,
      });
    }
  }, [state.screen, state.roundId, state.nickname, state.answers, summary]);

  // Load the global leaderboard each time the screen opens (after any pending save).
  useEffect(() => {
    if (state.screen !== 'leaderboard' || !isRemoteEnabled()) return undefined;
    let cancelled = false;
    setGlobalStatus('loading');
    pendingSaveRef.current
      .then(() => fetchGlobalLeaderboard())
      .then((entries) => {
        if (cancelled) return;
        setGlobalLeaderboard(entries);
        setGlobalStatus(entries ? 'ready' : 'failed');
      });
    return () => {
      cancelled = true;
    };
  }, [state.screen]);

  // Move focus to the new screen's content for keyboard and screen reader users.
  useEffect(() => {
    if (state.screen !== 'question') mainRef.current?.focus();
  }, [state.screen]);

  const handleStart = useCallback(
    (nickname: string) => {
      writeJson(STORAGE_KEYS.nickname, nickname);
      dispatch({
        type: 'START',
        nickname,
        round: buildRound(questions, random),
        now: Date.now(),
        questionTimeMs,
      });
    },
    [questions, random, questionTimeMs],
  );
  const handleAnswer = useCallback(
    (value: boolean) => dispatch({ type: 'ANSWER', value, now: Date.now() }),
    [],
  );
  const handleTimeout = useCallback(() => dispatch({ type: 'TIMEOUT' }), []);
  const handleNext = useCallback(() => dispatch({ type: 'NEXT', now: Date.now() }), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const shareText = summary ? buildShareText(summary, getAppUrl()) : '';

  const handleCopy = async () => {
    const ok = await copyText(shareText);
    setToast({ text: ok ? strings.result.copied : strings.result.copyFailed, id: Date.now() });
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title: strings.appTitle, text: shareText });
    } catch {
      // user cancelled or sharing failed: nothing to do
    }
  };

  const question = currentQuestion(state);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 pb-16 pt-3 sm:px-8">
      <header className="mb-10 flex items-center justify-between gap-4 border-b-2 border-border sm:mb-16">
        <span className="truncate font-mono text-sm text-muted" style={{ fontStretch: '87.5%' }}>
          {state.nickname && state.screen !== 'home' && (
            <span className="text-fg">{state.nickname}@</span>
          )}
          quiz-claude-code
        </span>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <main ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        {state.screen === 'home' && (
          <HomeScreen
            initialNickname={state.nickname}
            onStart={handleStart}
            onLeaderboard={() => dispatch({ type: 'LEADERBOARD' })}
          />
        )}

        {state.screen === 'question' && question && (
          <QuestionScreen
            question={question}
            index={state.index}
            total={state.round.length}
            phase={state.phase}
            answer={
              state.phase === 'feedback' ? state.answers[state.answers.length - 1] : undefined
            }
            statuses={state.answers.map((a) => a.status)}
            durationMs={questionTimeMs}
            onAnswer={handleAnswer}
            onTimeout={handleTimeout}
            onNext={handleNext}
          />
        )}

        {state.screen === 'result' && summary && (
          <ResultScreen
            summary={summary}
            canShare={canNativeShare()}
            onReview={() => dispatch({ type: 'REVIEW' })}
            onCopy={handleCopy}
            onShare={handleShare}
            onLeaderboard={() => dispatch({ type: 'LEADERBOARD' })}
            onRestart={() => dispatch({ type: 'RESTART' })}
          />
        )}

        {state.screen === 'review' && (
          <ReviewScreen
            round={state.round}
            answers={state.answers}
            onBack={() => dispatch({ type: 'BACK' })}
          />
        )}

        {state.screen === 'leaderboard' && (
          <LeaderboardScreen
            entries={
              globalStatus === 'ready' && globalLeaderboard ? globalLeaderboard : leaderboard
            }
            source={globalStatus === 'ready' ? 'global' : 'local'}
            remoteStatus={isRemoteEnabled() ? globalStatus : 'disabled'}
            highlight={lastEntry}
            storageAvailable={storageAvailable}
            onClear={() => {
              clearLeaderboard();
              setLeaderboard([]);
            }}
            onBack={() => dispatch({ type: 'BACK' })}
          />
        )}
      </main>

      <Toast message={toast} onDismiss={dismissToast} />
    </div>
  );
}
