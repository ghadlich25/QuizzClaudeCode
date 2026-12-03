-- Quiz Claude Code: one row per finished round.
-- Run this once in the Supabase SQL editor (or with `supabase db push`).

create table if not exists public.rounds (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(btrim(nickname)) between 2 and 20),
  score smallint not null check (score >= 0),
  total smallint not null check (total between 1 and 50),
  total_time_ms integer not null check (total_time_ms between 0 and 3600000),
  rank text not null check (rank in ('explorer', 'practitioner', 'specialist', 'master')),
  -- { "beginner": { "correct": 4, "total": 4 }, ... }
  by_level jsonb not null,
  -- { "security": { "correct": 1, "total": 3 }, ... }
  by_topic jsonb not null,
  -- [{ "questionId": "B01", "status": "correct", "timeMs": 4200 }, ...]
  answers jsonb not null,
  questions_version text,
  played_at timestamptz not null default now(),
  constraint rounds_score_within_total check (score <= total)
);

-- Fast leaderboard query: score desc, time asc, date asc.
create index if not exists rounds_leaderboard_idx
  on public.rounds (score desc, total_time_ms asc, played_at asc);

alter table public.rounds enable row level security;

-- The app runs in the browser with the public (anon/publishable) key:
-- anyone may insert a round and read rounds, nobody may update or delete.
drop policy if exists "rounds are readable" on public.rounds;
create policy "rounds are readable"
  on public.rounds for select
  to anon, authenticated
  using (true);

drop policy if exists "rounds can be inserted" on public.rounds;
create policy "rounds can be inserted"
  on public.rounds for insert
  to anon, authenticated
  with check (played_at <= now() + interval '5 minutes');
