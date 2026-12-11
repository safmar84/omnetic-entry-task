# Zentask

![Zentask](./src/assets/readme/banner.png)

A full-stack todo app built as the Omnetic entry task. Users register, log in and manage their own
todos. Every todo gets a Jira-like key such as `ZEN00001` that is never reused.

**Status: work in progress.** The frontend scaffold runs. The backend API is complete; the frontend is being built.
Progress is tracked in [docs/PLAN.md](./docs/PLAN.md).

## Stack

- **Frontend:** React 19, Vite, TypeScript, Jest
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

The first `docker compose up` builds the image and installs PHP dependencies, which takes a few minutes.

## Test and check

```bash
npm test               # unit tests (Jest)
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # TypeScript
npm run build          # production build

docker compose exec backend php bin/phpunit   # backend tests (with the stack running)
```

## API

The OpenAPI schema is in [backend/public/openapi.yaml](./backend/public/openapi.yaml). With the stack
running it is also served at http://localhost:8000/openapi.yaml (paste the URL into
https://editor.swagger.io to browse it).

## Project documents

- [docs/PLAN.md](./docs/PLAN.md) - steps and their completion criteria
- [docs/DECISIONS.md](./docs/DECISIONS.md) - why the project looks the way it does
- [AGENTS.md](./AGENTS.md) - instructions for AI coding agents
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
