# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack (fixed by the PRD)

React 18 + TypeScript (strict) + Vite · Tailwind CSS (theme tokens as CSS variables) · Zod · Vitest + Testing Library + user-event · ESLint + Prettier · npm. No router: a reducer controls which screen is shown. If routes are added later, use hash routing for GitHub Pages.

## Commands

```bash
npm run dev                 # Vite dev server
npm run build               # production build → dist/
npm run preview
npm test -- --run           # all tests once (CI form)
npm run test:watch
npx vitest run src/domain/buildRound.test.ts   # single test file
npx vitest run -t "test name"                  # single test by name
npm run lint
npm run format
npm run validate:questions  # Zod schema + content rules on questions.json
```

CI (`.github/workflows/deploy.yml`) runs on push to `main`: `npm ci` → lint → `validate:questions` → `npm test -- --run` → build → `actions/deploy-pages`. Set `VITE_BASE` to `/<repo>/` for GitHub Pages; the default is `/`. `VITE_APP_URL` sets the URL in the share text, falling back to `window.location.origin + base`. The build must also work on Vercel with no extra configuration.

Supabase is optional. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (anon/publishable key only, never the service_role key: every `VITE_*` value ships to the browser). The schema lives in `supabase/migrations/` (`0001_rounds.sql`, then `0002_grants.sql`). Run them in order in the Supabase SQL editor. Newer projects don't auto-grant table privileges to `anon`, so without 0002 every request fails with `42501 permission denied`. In CI the two values come from GitHub repository **variables** of the same name.

## Architecture

- **`src/domain/`** holds pure logic with no React. `buildRound` draws 4 beginner, 3 intermediate and 3 advanced questions, ordered by level and shuffled within each level. It avoids repeating a `topic` while alternatives remain. The split lives in the `ROUND_COMPOSITION` constant. Also here: `scoring` (rank thresholds 0–4 / 5–7 / 8–9 / 10, plus per-level and per-topic breakdowns), `shareText`, `schema.ts` (Zod) and `types.ts`.
- **`src/state/quizReducer.ts`** is a pure state machine over the screens `home | question | result | review | leaderboard`. The `question` screen has two sub-states (`phase`): awaiting an answer, and feedback shown. The reducer stays pure: `START` receives a round already built by `buildRound(questions, random)`, and actions carry `now` timestamps.
- **`src/hooks/useCountdown.ts`** runs a 30s timer. It computes remaining time from `Date.now()` timestamps instead of summing ticks, and keeps counting while the tab is hidden. A timeout records status `timeout`, `userAnswer: null` and `timeMs: 30000`, and counts as wrong. There is no timer during feedback.
- **`src/storage/leaderboard.ts`** reads and writes the local top 10 under the localStorage key `cc-quiz:leaderboard:v1`. Sort order is score desc → totalTimeMs asc → playedAt asc. Wrap every localStorage access in try/catch: the app must still work if storage is unavailable or the stored JSON is corrupted.
- **`src/storage/remote.ts`** is the optional Supabase layer: `saveRound` inserts one row per finished round into `rounds` (summary + per-question answers), and `fetchGlobalLeaderboard` reads the global top 10. supabase-js is loaded with a dynamic `import()` so it stays out of the initial bundle. Every function fails soft (`false`/`null`) when env vars are missing or the request fails, and the UI falls back to the local leaderboard. RLS allows anon `select` and `insert` only. Scores are client-reported and can be forged; that is acceptable for a just-for-fun ranking.
- **`src/App.tsx`** wires the reducer to the screens and saves each finished round once (guarded by `roundId`), locally and to Supabase when enabled. The leaderboard screen waits for any pending save, then loads the global top 10. It takes `random`, `questions` and `questionTimeMs` as props so flow tests are deterministic.
- **`src/data/questions.json`** is the question bank, shaped as `{ version, updatedAt, questions[] }` with 60 questions, 20 per level. The content lives only here, so adding a question must not require any code change.
- **`src/i18n/pt-BR.ts`** holds every UI string.

## Conventions

- **Language:** code, identifiers, commits and the README are in English. All UI copy and question content are in Brazilian Portuguese, kept in `src/i18n/pt-BR.ts` and `questions.json`.
- **No analytics and no runtime external calls** beyond fonts, user-clicked doc links and the optional Supabase project. This deviates from PRD RNF-04/05 by the owner's decision: nicknames and round results are stored in Supabase when it is configured. Never use `dangerouslySetInnerHTML`, since the nickname is user input.
- **Visual style:** "the terminal as hardware". The dark theme looks like an amber-phosphor CRT and the light theme like line-printer greenbar paper. Colors are CSS variables in `src/styles/index.css`, holding RGB channels and exposed as Tailwind colors (`bg`, `surface`, `band`, `fg`, `muted`, `accent`, …). Every text pair passes AA in both themes; re-check contrast if you change one. The accent is burnt orange/amber, deliberately _not_ `#D97757` (the PRD forbids Anthropic's visual identity). Type: Martian Mono, set wide via `font-stretch` in `.display`, for display text, statements and prompts; Atkinson Hyperlegible Next for explanations. Structure carries information: screens open with a `$ command --flags` prompt (`.prompt`), progress has one cell per question colored by outcome, the timer has one cell per second, and results use block bars. The only ambient motion is the typed command on the home screen.
- **Accessibility (WCAG 2.1 AA):**
  - full keyboard play: `V`/`←` = True, `F`/`→` = False, Enter = next
  - focus moves to the Next button when feedback appears
  - the feedback panel uses `aria-live="polite"`
  - the timer announces only at 10s and 0s
  - respect `prefers-reduced-motion`
  - touch targets are at least 44px
  - the layout works down to 360px
- **Bundle:** keep the initial bundle under 200 KB gzip.

## Question content rules (PRD §7.1, enforced by tests)

- IDs are unique (`B01`…, `I01`…, `A01`…).
- Each level has exactly 20 questions and covers at least 3 topics; the bank as a whole covers all 4 topics.
- 30–60% of each level's answers are false.
- Statements are at most 200 characters, with no double negatives.
- Explanations are 2–4 sentences.
- `docUrl` uses `https://`.

When adding or changing questions, check each statement and `docUrl` against the current official Claude Code docs at `https://code.claude.com/docs/en/`. The old `docs.claude.com` paths redirect, and some of them (`iam`, `slash-commands`) now land on different pages. Bump `updatedAt` and log what changed in `docs/CONTENT_CHANGES.md`.
