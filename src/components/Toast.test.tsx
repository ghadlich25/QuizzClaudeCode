import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast } from './Toast';

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('restarts the timer when the same text is shown again', () => {
    const onDismiss = vi.fn();
    const { rerender } = render(
      <Toast message={{ text: 'Copiado!', id: 1 }} onDismiss={onDismiss} />,
    );
    act(() => vi.advanceTimersByTime(2_000));
    rerender(<Toast message={{ text: 'Copiado!', id: 2 }} onDismiss={onDismiss} />);
    act(() => vi.advanceTimersByTime(2_000));
    expect(onDismiss).not.toHaveBeenCalled();
    expect(screen.getByText('Copiado!')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(600));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
