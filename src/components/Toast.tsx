import { useEffect } from 'react';

export interface ToastMessage {
  text: string;
  /** Unique per show, so an identical message still restarts the timer. */
  id: number;
}

interface Props {
  message: ToastMessage | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({ message, onDismiss, durationMs = 2500 }: Props) {
  useEffect(() => {
    if (!message) return undefined;
    const id = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(id);
  }, [message, onDismiss, durationMs]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-4"
    >
      {message && (
        <div className="fade-in rounded-md border border-border bg-surface px-4 py-2 font-mono text-sm shadow-lg">
          {message.text}
        </div>
      )}
    </div>
  );
}
