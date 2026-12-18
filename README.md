# Zentask

![Zentask](./src/assets/readme/banner.png)

> **Branch `agentic-setup`:** work done after the submission, as preparation for the interview.
> The submitted version is `main` (commit `16cc5dc`). What was added and why is in
> [docs/PLAN.md](./docs/PLAN.md) and [docs/DECISIONS.md](./docs/DECISIONS.md), step 5 onwards.

A full-stack todo app built as the Omnetic entry task. Users register, log in and manage their own
todos. Every todo gets a Jira-like key such as `ZEN00001` that is never reused.

What you can do:

- register and log in; the session lives in an HttpOnly cookie, ends after 60 minutes of inactivity,
  and changes are protected against CSRF
- see your todos split into To-do and Completed, with quick actions to complete, edit or delete
- open a todo at its own address (`/todos/ZEN00001`) to read, edit, complete or delete it
- create todos with a title and an optional description

How it was built, step by step, is in [docs/PLAN.md](./docs/PLAN.md), and why in
[docs/DECISIONS.md](./docs/DECISIONS.md).

## Stack

- **Frontend:** React 19, Vite, TypeScript, RTK Query, React Router 7, CSS Modules, Jest
- **Backend:** PHP 8.5, Symfony 7.4, PostgreSQL 18, FrankenPHP, Docker

## Requirements

- Docker with Compose (backend and database)
- Node.js 18, 20 or 22+ with npm (frontend)

## Run locally

```bash
docker compose up   # backend on http://localhost:8000, with PostgreSQL
npm install
npm start           # frontend on http://localhost:5173
```

Run `docker compose up` and `npm start` in two terminals, then open http://localhost:5173 and register.
The first `docker compose up` builds the image and installs PHP dependencies, which takes a few
minutes. The frontend dev server forwards `/api` to the backend on port 8000.

## Test and check

```bash
npm test               # unit tests (Jest)
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # TypeScript
npm run build          # production build
npm run e2e            # end-to-end tests in Chromium (needs the backend running)

docker compose exec backend php bin/phpunit   # backend tests (with the stack running)
```

### Try the session timeout

Sessions end after 60 minutes of inactivity. To see what happens without waiting, end all sessions
on the server, then click any action in the app: it opens the login page with a notice.

```bash
docker compose exec backend sh -c 'rm -f "$(php -r "echo session_save_path() ?: sys_get_temp_dir();")"/sess_*'
```

## API

The OpenAPI schema is in [backend/public/openapi.yaml](./backend/public/openapi.yaml). With the stack
running it is also served at http://localhost:8000/openapi.yaml (paste the URL into
https://editor.swagger.io to browse it).

## Agentic setup

How an AI coding agent works on this project, built on the `agentic-setup` branch (decisions 4.1
and 5.1 to 10.2). Each part closes a gap the one before it left open.

| Part             | Where                                                 | What it does                                                                          |
| ---------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Rules            | `AGENTS.md`, `.claude/rules/`                         | working rules and the decided conventions, scoped to `src/` and `backend/`            |
| Hooks            | `.claude/settings.json`, `.claude/hooks/`             | check every edited file at once, and the changed parts before the agent finishes      |
| End-to-end tests | `e2e/`, `npm run e2e`                                 | the main flows in Chromium against the real backend                                   |
| Browser          | `.mcp.json`                                           | Playwright MCP, so the agent can look at a UI change itself                           |
| Skills           | `.claude/skills/`                                     | `add-endpoint`, `add-feature-slice`, and `decision-record`, which only the human runs |
| Evals            | `evals/`, `npm run eval:checks`, `npm run eval:tasks` | which checks catch planted bugs; whether the skills help on real tasks                |

Results are in [evals/results](./evals/results). Of six planted bugs, the tests catch the two that
lose or expose data; nothing automatic catches the other four (a public todo list and three broken
frontend rules). An AI review catches all six and stays quiet on a harmless change. On two small
tasks the agent passed hidden acceptance tests with and without the project skills, so these tasks
show no benefit of the skills yet.

## What I would do next

The deadline left about 90 minutes for everything after the Docker setup, so I built what the brief
requires and cut the rest. The `agentic-setup` branch has since added the end-to-end tests, the
agent skills and the check evaluation. In order of value:

1. **Cheap checks for what only the review caught** (`evals/results`): an ESLint rule for the
   frontend layers, a check for hard-coded colors, a check for unused translation keys, and a test
   that every protected route answers 401 without a session.
2. **Concurrency test** for todo keys: many parallel creates must give unique keys. The row lock
   is in place; the test is not.
3. **Static analysis:** PHPStan for the backend.
4. **Evals that say more:** harder tasks that separate the variants, several runs per variant, and
   a scheduled run, so a change to the rules or skills is measured instead of guessed.
5. **UX:** undo after delete, optimistic updates, a demo account with sample data.
6. **Text contrast:** the grey text from the design (`#7A869A`) is below WCAG AA; agree a darker
   shade with design (see decision 3.7).

## Project documents

- [docs/PLAN.md](./docs/PLAN.md) - steps and their completion criteria
- [docs/DECISIONS.md](./docs/DECISIONS.md) - why the project looks the way it does
- [AGENTS.md](./AGENTS.md) - instructions for AI coding agents
- [evals/README.md](./evals/README.md) - how the evals work and how to run them
- [prototype/index.html](./prototype/index.html) - the target UI, open it in a browser

---

## Original task

The assignment as handed over, kept unchanged apart from heading levels and the banner, which moved to the top.

> Quick Overview
> **The repository**
> A React scaffold built on Vite with TypeScript. There is no backend
> prepared — that's up to you.
>
> **The app**<br>
> This is what you will build: open `prototype/index.html` in your browser — a
> clickable preview with mocked data, handed over the same way our product team
> hands work to us.
>
> **Use of AI**
> We advise you to use AI tools (Claude, Copilot, Cursor, …) — we do, daily.
> But submit only code you own: in the interview you will extend this exact
> project live.

### Backend

Build your own REST API. From scratch.

- **PHP is strongly advised** — it is our stack (Symfony welcome). If you
  really don't work with PHP, use your preferred technology.
- **Auth is cookie-based**: register, login, logout. No tokens in
  `localStorage`, CSRF protection is a bonus.
- **Todos belong to users**: full CRUD + complete/incomplete, and a user can
  only ever see or touch their own todos.
- **Each todo gets a Jira-like key** (e.g. `ZEN00001`): prefix and digit count
  are set in backend config. Keys are per user, sequential, unique and never
  reused. Generate them in application code: no DB auto-increment, sequences,
  triggers or stored procedures.
- **OpenAPI schema is a required deliverable**: document your API
  and tell us in the README where to find it.
- **Persistence is your choice** — pick something you can defend.
- **`docker compose up` must start your backend (and database)**. If we can't
  run it in 5 minutes, we can't review it.

### Frontend

Build it against your own API, matching the prototype in `prototype/index.html`.

1. Login and register pages
2. A todo list with all todos of the logged-in user
3. Each todo has a quick actions button revealing delete and complete
4. Clicking a todo opens the todo detail page
5. The detail shows the todo in full length, with edit, delete, and
   mark-as-completed actions

##### Technical requirements

- **Stateful fetching**: loading, error, and success states are handled.
- **Error handling**: failed requests surface to the user.
- **Component system**: basic building blocks (Button, Checkbox, Card…).
- **A tested utility function**: at least one utility covered with Jest.

##### Tooling

- Design tokens (colors, typography) live in `src/theme/tokens.ts` — wire them into any styling solution you like
- For unit testing, [Jest](https://jestjs.io/) is already installed
- Use our prettier, eslint, and typescript config for static testing
  `npm run lint`, `npm run format:check`, `npm run typecheck`

### Before you submit

Make sure every box ticks — on a clean machine, not just yours:

- [ ] `docker compose up` starts your backend — PHP or Node — together with its database
- [ ] `npm install`, then `npm start` runs the frontend (on `http://localhost:5173`) against it
- [ ] All tests pass: `npm test`
- [ ] Lint, formatting and types are clean: `npm run lint && npm run format:check && npm run typecheck`
- [ ] Your README explains the setup and where the OpenAPI schema lives

Feel free to update the README with any notes, feedback or comments.

**That's it! Good luck!**
