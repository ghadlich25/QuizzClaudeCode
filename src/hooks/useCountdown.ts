import { useEffect, useRef, useState } from 'react';

interface Options {
  durationMs: number;
  /** When false the countdown is frozen at its current value. */
  running: boolean;
  /** Changing this value restarts the countdown from `durationMs`. */
  resetKey: unknown;
  onExpire: () => void;
  tickMs?: number;
}

/**
 * Timestamp-based countdown: remaining time is derived from Date.now(), so
 * throttled timers (hidden tabs) never cause drift.
 */
export function useCountdown({
  durationMs,
  running,
  resetKey,
  onExpire,
  tickMs = 250,
}: Options): number {
  const [remainingMs, setRemainingMs] = useState(durationMs);
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  // Reset during render (not in an effect) so the first frame after a reset never shows the
  // previous value — otherwise screen readers could hear a stale "time's up" announcement.
  const resetting = prevResetKey !== resetKey;
  if (resetting) {
    setPrevResetKey(resetKey);
    setRemainingMs(durationMs);
  }
  const startedAtRef = useRef(Date.now());
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    startedAtRef.current = Date.now();
    expiredRef.current = false;
  }, [resetKey, durationMs]);

  useEffect(() => {
    if (!running) return undefined;
    const update = () => {
      const remaining = Math.max(0, durationMs - (Date.now() - startedAtRef.current));
      setRemainingMs(remaining);
      if (remaining === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current();
      }
    };
    update();
    const id = window.setInterval(update, tickMs);
    return () => window.clearInterval(id);
  }, [running, durationMs, tickMs, resetKey]);

  return resetting ? durationMs : remainingMs;
}
