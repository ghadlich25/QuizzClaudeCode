# Claude Code Quiz (True/False)

A short (~5 min), static web quiz in **Brazilian Portuguese** that teaches Claude Code concepts. Each round has 10 true/false statements with progressive difficulty (4 beginner → 3 intermediate → 3 advanced). The quiz runs a 30s timer per question and gives immediate feedback with a link to the official docs. It keeps a local leaderboard and produces a result you can share on Slack.

No analytics. Results are kept in the browser (`localStorage`). They can optionally also be saved to [Supabase](#supabase-optional) for a global leaderboard and play history.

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

## Deploy

### GitHub Pages

`.github/workflows/deploy.yml` runs on every push to `main`. It runs lint, content validation and tests, then builds and deploys with `actions/deploy-pages`.

1. In the repository settings, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. The workflow builds with `VITE_BASE=/<repo-name>/`, so assets load from the subpath.
3. Optional: set a repository variable `VITE_APP_URL` with the public URL used in the share text.

### Vercel

Import the repository; the Vite preset works as is (output: `dist`, base `/`).

## Supabase (optional)

Without Supabase the app works fully, with a browser-only leaderboard. With it, every finished round is stored in a `rounds` table, which gives a global leaderboard and play history for the program team.

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/migrations/0001_rounds.sql`](./supabase/migrations/0001_rounds.sql), then [`0002_grants.sql`](./supabase/migrations/0002_grants.sql). Together they create the table, constraints, RLS policies and API grants: anyone can read and insert, nobody can update or delete. Newer Supabase projects need the explicit grants.
3. Copy `.env.example` to `.env.local` and fill in the values from **Project Settings → API**:

   ```bash
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon or publishable key>
   ```

   Use the public anon or publishable key only, never `service_role`/secret: `VITE_*` values are bundled into the browser.

4. Restart `npm run dev`.
5. For deploys, add the same two values as GitHub **repository variables** (Settings → Secrets and variables → Actions → Variables), or as Vercel environment variables.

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

| Variable                 | Default                         | Purpose                                                      |
| ------------------------ | ------------------------------- | ------------------------------------------------------------ |
| `VITE_BASE`              | `/`                             | Public base path, e.g. `/claude-code-quiz/` for GitHub Pages |
| `VITE_APP_URL`           | `window.location.origin + base` | URL included in the shared result                            |
| `VITE_SUPABASE_URL`      | unset                           | Supabase project URL (enables the global leaderboard)        |
| `VITE_SUPABASE_ANON_KEY` | unset                           | Supabase anon/publishable key                                |
