# Claude Code Quiz (True/False)

A short (~5 min), static web quiz in **Brazilian Portuguese** that teaches Claude Code concepts. Each round has 10 true/false statements with progressive difficulty (4 beginner → 3 intermediate → 3 advanced). The quiz runs a 30s timer per question and gives immediate feedback with a link to the official docs. It keeps a local leaderboard and produces a result you can share on Slack.

No backend, no analytics: everything stays in the browser (`localStorage`).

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

### Environment variables

| Variable       | Default                         | Purpose                                                      |
| -------------- | ------------------------------- | ------------------------------------------------------------ |
| `VITE_BASE`    | `/`                             | Public base path, e.g. `/claude-code-quiz/` for GitHub Pages |
| `VITE_APP_URL` | `window.location.origin + base` | URL included in the shared result                            |
