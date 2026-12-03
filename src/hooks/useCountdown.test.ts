import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCountdown } from './useCountdown';

describe('useCountdown', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('counts down and fires onExpire once at 30s', () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() =>
      useCountdown({ durationMs: 30_000, running: true, resetKey: 1, onExpire }),
    );
    expect(result.current).toBe(30_000);
    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current).toBe(20_000);
    act(() => vi.advanceTimersByTime(20_000));
    expect(result.current).toBe(0);
    act(() => vi.advanceTimersByTime(5_000));
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('stops when no longer running (answered)', () => {
    const onExpire = vi.fn();
    const { result, rerender } = renderHook(
      ({ running }) => useCountdown({ durationMs: 30_000, running, resetKey: 1, onExpire }),
      { initialProps: { running: true } },
    );
    act(() => vi.advanceTimersByTime(5_000));
    rerender({ running: false });
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(25_000);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it('restarts when resetKey changes', () => {
    const onExpire = vi.fn();
    const { result, rerender } = renderHook(
      ({ key }) => useCountdown({ durationMs: 30_000, running: true, resetKey: key, onExpire }),
      { initialProps: { key: 1 } },
    );
    act(() => vi.advanceTimersByTime(12_000));
    rerender({ key: 2 });
    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current).toBe(29_000);
  });

  it('never renders the previous value after a reset (no stale "time is up")', () => {
    const onExpire = vi.fn();
    const seen: number[] = [];
    const { rerender } = renderHook(
      ({ key }) => {
        const remaining = useCountdown({
          durationMs: 30_000,
          running: true,
          resetKey: key,
          onExpire,
        });
        seen.push(remaining);
        return remaining;
      },
      { initialProps: { key: 1 } },
    );
    act(() => vi.advanceTimersByTime(30_000));
    expect(onExpire).toHaveBeenCalledTimes(1);
    seen.length = 0;
    rerender({ key: 2 });
    expect(seen.every((value) => value === 30_000)).toBe(true);
  });

  it('uses timestamps, so a jump in wall-clock time is reflected without ticks', () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() =>
      useCountdown({ durationMs: 30_000, running: true, resetKey: 1, onExpire, tickMs: 60_000 }),
    );
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});
