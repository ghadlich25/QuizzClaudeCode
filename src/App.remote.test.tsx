import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { seededRandom } from './domain/random';
import { fetchGlobalLeaderboard, saveRound } from './storage/remote';

vi.mock('./storage/remote', () => ({
  isRemoteEnabled: () => true,
  saveRound: vi.fn().mockResolvedValue(true),
  fetchGlobalLeaderboard: vi.fn(),
}));

const globalEntry = {
  nickname: 'carla',
  score: 10,
  totalTimeMs: 50_000,
  rank: 'master' as const,
  playedAt: '2026-12-01T10:00:00.000Z',
};

async function playRound(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Seu apelido'), 'Ana{Enter}');
  for (let i = 0; i < 10; i++) {
    await user.keyboard('v');
    await user.keyboard('{Enter}');
  }
}

describe('App with Supabase enabled', () => {
  beforeEach(() => {
    vi.mocked(saveRound).mockClear();
    vi.mocked(fetchGlobalLeaderboard).mockReset();
  });

  it('saves each finished round once, with answers and summary', async () => {
    vi.mocked(fetchGlobalLeaderboard).mockResolvedValue([]);
    const user = userEvent.setup();
    render(<App random={seededRandom(9)} />);
    await playRound(user);
    expect(saveRound).toHaveBeenCalledTimes(1);
    const record = vi.mocked(saveRound).mock.calls[0]![0];
    expect(record.nickname).toBe('Ana');
    expect(record.answers).toHaveLength(10);
    expect(record.summary.total).toBe(10);
  });

  it('shows the global leaderboard', async () => {
    vi.mocked(fetchGlobalLeaderboard).mockResolvedValue([globalEntry]);
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Ranking' }));
    expect(await screen.findByText('carla')).toBeInTheDocument();
    expect(screen.getByText(/todas as pessoas que jogaram/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpar ranking' })).not.toBeInTheDocument();
  });

  it('falls back to the local leaderboard when Supabase fails', async () => {
    vi.mocked(fetchGlobalLeaderboard).mockResolvedValue(null);
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Ranking' }));
    expect(await screen.findByText(/Não foi possível carregar o ranking/)).toBeInTheDocument();
    expect(screen.getByText(/apenas neste navegador/)).toBeInTheDocument();
  });
});
