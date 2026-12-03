import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { seededRandom } from './domain/random';
import { STORAGE_KEYS } from './storage/safeStorage';

async function startRound(user: ReturnType<typeof userEvent.setup>, nickname = 'Ana') {
  const input = screen.getByLabelText('Seu apelido');
  await user.clear(input);
  await user.type(input, `${nickname}{Enter}`);
}

describe('App flow', () => {
  afterEach(() => vi.useRealTimers());

  it('keeps Start disabled until the nickname is valid', async () => {
    const user = userEvent.setup();
    render(<App random={seededRandom(1)} />);
    const start = screen.getByRole('button', { name: 'Começar' });
    expect(start).toBeDisabled();
    await user.type(screen.getByLabelText('Seu apelido'), 'a');
    expect(start).toBeDisabled();
    await user.type(screen.getByLabelText('Seu apelido'), 'b');
    expect(start).toBeEnabled();
  });

  it('plays a full round using only the keyboard and saves it to the leaderboard', async () => {
    const user = userEvent.setup();
    render(<App random={seededRandom(7)} />);
    await startRound(user);

    for (let i = 1; i <= 10; i++) {
      expect(screen.getByText(`Pergunta ${i} de 10`)).toBeInTheDocument();
      await user.keyboard(i % 2 === 0 ? 'f' : 'v');
      const feedback = await screen.findByTestId('feedback');
      expect(within(feedback).getByText(/A afirmação é/)).toBeInTheDocument();
      // Answer buttons are locked after answering (RN-01).
      expect(screen.getByRole('button', { name: 'Verdadeiro' })).toBeDisabled();
      const next = within(feedback).getByRole('button', {
        name: i === 10 ? 'Ver resultado' : 'Próxima',
      });
      expect(next).toHaveFocus();
      await user.keyboard('{Enter}');
    }

    expect(screen.getByRole('heading', { name: 'Resultado' })).toBeInTheDocument();
    expect(screen.getByTestId('score')).toHaveTextContent(/Você acertou \d+ de 10/);
    expect(
      screen.getByText(/Iniciante \d\/4 · Intermediário \d\/3 · Avançado \d\/3/),
    ).toBeInTheDocument();

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.leaderboard) ?? '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].nickname).toBe('Ana');
    expect(window.localStorage.getItem(STORAGE_KEYS.nickname)).toBe('"Ana"');

    await user.click(screen.getByRole('button', { name: 'Revisar respostas' }));
    expect(screen.getAllByTestId('review-item')).toHaveLength(10);
    await user.click(screen.getByRole('button', { name: 'Só erros' }));
    const wrongCount = screen.queryAllByTestId('review-item').length;
    expect(wrongCount).toBeLessThanOrEqual(10);
    await user.click(screen.getByRole('button', { name: 'Voltar' }));

    await user.click(screen.getByRole('button', { name: 'Ver ranking' }));
    expect(screen.getByText('(você)')).toBeInTheDocument();
  });

  it('moves focus to the new statement after "Próxima"', async () => {
    const user = userEvent.setup();
    render(<App random={seededRandom(4)} />);
    await startRound(user);
    await user.keyboard('v');
    await user.keyboard('{Enter}');
    expect(screen.getByText('Pergunta 2 de 10')).toBeInTheDocument();
    expect(document.activeElement).toContainElement(document.getElementById('question-statement'));
  });

  it('arrow keys answer too', async () => {
    const user = userEvent.setup();
    render(<App random={seededRandom(3)} />);
    await startRound(user);
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Falso' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('marks a question as "Tempo esgotado" after 30 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App random={seededRandom(2)} />);
    await startRound(user);

    act(() => vi.advanceTimersByTime(20_500));
    expect(screen.getByTestId('timer-seconds')).toHaveTextContent('10s');
    act(() => vi.advanceTimersByTime(10_000));

    const feedback = screen.getByTestId('feedback');
    expect(within(feedback).getByText('Tempo esgotado ⏱')).toBeInTheDocument();
  });

  it('shows the empty leaderboard and the local-only notice', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Ranking' }));
    expect(screen.getByText(/Ninguém jogou neste navegador ainda/)).toBeInTheDocument();
    expect(screen.getByText(/apenas neste navegador/)).toBeInTheDocument();
  });

  it('copies the result text to the clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    render(<App random={seededRandom(5)} questionTimeMs={30_000} />);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await startRound(user);
    for (let i = 0; i < 10; i++) {
      await user.keyboard('v');
      await user.keyboard('{Enter}');
    }
    await user.click(screen.getByRole('button', { name: 'Copiar resultado' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('🧠 Quiz Claude Code —'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Jogue também: http'));
    expect(await screen.findByText('Copiado!')).toBeInTheDocument();
  });
});
