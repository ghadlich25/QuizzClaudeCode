# Claude Code Quiz (True/False)

A short (~5 min), static web quiz in **Brazilian Portuguese** that teaches Claude Code concepts. Each round has 10 true/false statements with progressive difficulty (4 beginner → 3 intermediate → 3 advanced). The quiz runs a 30s timer per question and gives immediate feedback with a link to the official docs. It keeps a leaderboard and produces a result you can share on Slack.

Live at **https://quizz-claude-code-pi.vercel.app/**, deployed on Vercel. Finished rounds are stored in [Supabase](#data-storage-supabase), which powers a global leaderboard and play history. No analytics.

Product requirements are in [`prd.md`](./prd.md).

## Stack

React 18, TypeScript, Vite, Tailwind CSS, Zod, Vitest and Testing Library.

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev          # http://localhost:5173
```

## Scripts

| Command                      | What it does                                         |
| ---------------------------- | ---------------------------------------------------- |
| `npm run dev`                | Dev server                                           |
| `npm run build`              | Type-check and build to `dist/`                      |
| `npm run preview`            | Serve the production build                           |
| `npm test -- --run`          | Run all tests once                                   |
| `npm run test:watch`         | Tests in watch mode                                  |
| `npm run lint`               | ESLint and Prettier check                            |
| `npm run format`             | Format with Prettier                                 |
| `npm run validate:questions` | Validate `questions.json` (schema and content rules) |

Run a single test file with `npx vitest run src/domain/buildRound.test.ts`, or a single test by name with `npx vitest run -t "name"`.

## Adding or editing questions

Questions live in [`src/data/questions.json`](./src/data/questions.json); no code change is needed. Each question has this shape:

```json
{
  "id": "B21",
  "level": "beginner",
  "topic": "concepts",
  "statement": "Afirmação em PT-BR (≤ 200 caracteres)",
  "answer": true,
  "explanation": "Duas a quatro frases que ensinam o conceito correto.",
  "docUrl": "https://code.claude.com/docs/en/overview"
}
```

- `level` is `beginner`, `intermediate` or `advanced`. The ID prefix must match the level (`B`, `I` or `A`).
- `topic` is `concepts`, `daily-use`, `extensibility` or `security`.
- Content rules (enforced by `npm run validate:questions` and by the tests):
  - Every ID is unique.
  - Each level has 20 questions and covers at least 3 topics.
  - Between 30% and 60% of each level's answers are false.
  - Statements have at most 200 characters.
  - Explanations have 2–4 sentences.
  - Links use `https://`.
- Verify every statement and link against the current official docs. Then bump `updatedAt` and describe the change in your PR (see [`docs/CONTENT_CHANGES.md`](./docs/CONTENT_CHANGES.md)).

The round composition (4/3/3) is the `ROUND_COMPOSITION` constant in `src/domain/buildRound.ts`.

## Deploy (Vercel)

The app is hosted on Vercel. GitHub Pages is no longer used.

- The GitHub repository is connected to a Vercel project. Every push to `main` triggers a production deploy, and other branches get preview deploys.
- Vercel's Vite preset needs no extra configuration: build `npm run build`, output `dist/`, base `/`.
- Set these in **Vercel → Project → Settings → Environment Variables**:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - optionally, `VITE_APP_URL` (`https://quizz-claude-code-pi.vercel.app/`)
- `VITE_*` values are baked into the bundle at build time, so after you change one, **redeploy**. Saving the variable alone does not update the live site.

`.github/workflows/deploy.yml` (GitHub Pages) is legacy and is not the deploy path.

## Data storage (Supabase)

Every finished round is saved in two places:

- **The browser:** a top 10 in `localStorage` (`cc-quiz:leaderboard:v1`), always.
- **Supabase:** one row per round in the `rounds` table, when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set.

The leaderboard screen waits for the save to finish, then shows the **global** top 10 from Supabase. It falls back to the local top 10 in three cases:

- Supabase is not configured.
- Supabase is unreachable.
- The request fails.

supabase-js is loaded lazily, so it stays out of the initial bundle.

### Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/migrations/0001_rounds.sql`](./supabase/migrations/0001_rounds.sql), then [`0002_grants.sql`](./supabase/migrations/0002_grants.sql). They create the table, constraints, RLS policies and API grants. Newer Supabase projects need the explicit grants; without them every request fails with `42501 permission denied`.
3. For local development, copy `.env.example` to `.env.local` (git-ignored) and fill in the values from **Project Settings → API**:

   ```bash
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon or publishable key>
   ```

   Use the public anon or publishable key only, never `service_role`/secret: `VITE_*` values are bundled into the browser.

4. Restart `npm run dev`.
5. For production, add the same two values in Vercel and redeploy (see [Deploy](#deploy-vercel)).

### Access rules

Row Level Security lets the public key `select` and `insert` only. Nobody can update or delete rows through the API. To clean up test or abusive rows, use the SQL Editor:

```sql
delete from public.rounds where nickname = 'some-nickname';
```

Tests never touch the real database: Vitest blanks the Supabase variables.

### What is stored

Each row stores:

- the nickname
- score, total and total time
- rank
- per-level and per-topic tallies
- each answer's question ID, status and time
- the question bank version

Example queries for the program team:

```sql
-- Rounds per day
select date_trunc('day', played_at) as day, count(*) from rounds group by 1 order by 1;

-- Most missed questions
select a->>'questionId' as question, count(*) filter (where a->>'status' <> 'correct') as misses
from rounds, jsonb_array_elements(answers) a
group by 1 order by misses desc limit 10;
```

> Scores are reported by the browser, so a determined user could forge one. That is acceptable for a just-for-fun ranking; do not attach prizes to it.

### Environment variables

| Variable                 | Default                         | Purpose                                               |
| ------------------------ | ------------------------------- | ----------------------------------------------------- |
| `VITE_BASE`              | `/`                             | Public base path (leave unset on Vercel)              |
| `VITE_APP_URL`           | `window.location.origin + base` | URL included in the shared result                     |
| `VITE_SUPABASE_URL`      | unset                           | Supabase project URL (enables the global leaderboard) |
| `VITE_SUPABASE_ANON_KEY` | unset                           | Supabase anon/publishable key                         |
