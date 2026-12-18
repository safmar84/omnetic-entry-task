# Evals

Measurements of the agent setup, run on demand rather than in CI. The reasons are in decision 10.1
in [docs/DECISIONS.md](../docs/DECISIONS.md).

Both evals work in throwaway git worktrees under `~/.cache/zentask-evals` (inside the home folder,
because Colima shares only the home folder with Docker), so the working tree is never touched.
They need the backend running (`docker compose up -d`) and Claude Code logged in.

## Check evaluation

```bash
npm run eval:checks                  # all bugs, with the AI review
npm run eval:checks -- --no-review   # only the automatic checks, no Claude Code calls
npm run eval:checks -- --only reused-key
```

Each bug in `checks/bugs/` is a small patch described in `checks/bugs.json`. For every bug the
script applies the patch to a clean worktree and records which layer notices it:

- **Lint + types**: `npm run lint` and `npm run typecheck`
- **Jest**: `npm test`
- **PHPUnit**: the backend tests, in a one-off container with the worktree's code
- **AI review**: Claude Code reads the diff and the project rules and lists problems; a second,
  cheaper call decides whether one of them is the planted bug

First it runs the checks on the unchanged code; they must all pass. The `control` patch is a harmless
change with no bug: a finding there is a false alarm, which shows whether the review is precise or
just suspicious. Results go to `results/`.

To add a bug: change the code in a worktree, save `git diff` as `checks/bugs/<id>.patch`, and add
its description to `checks/bugs.json`. The description is given only to the judge, never to the
reviewer.

## Agent task evaluation

```bash
npm run eval:tasks -- --no-agent     # score the untouched code: tests the eval, costs nothing
npm run eval:tasks                   # every task, without and with the project skills
npm run eval:tasks -- --only todo-counts --variant with-skills
```

Each task in `tasks/` has a prompt (`task.md`) and a hidden acceptance test. For every task and
variant the script starts a clean worktree, removes `.claude/skills/` for the `without-skills`
variant, and runs Claude Code unattended (`claude -p`, edits accepted, a fixed list of allowed
commands, hooks on, MCP off, at most $3 and 60 turns). Then it scores the result with scripts:

- the project checks: lint and types, Prettier, Jest, PHPUnit, and for frontend tasks the
  end-to-end suite against the worktree's frontend on port 5174;
- the hidden acceptance test, copied in only after the agent has finished;
- project rules: the README "Original task" untouched, no unused translations, no hard-coded
  colors, imports only to lower layers, a test added by the agent.

In the worktree the agent runs PHP with `node evals/backend.mjs <args>`, a one-off container with
the worktree's code, because `docker compose exec backend` would run the main checkout. Migrations
and schema commands are blocked, so the dev database stays as it is. The diff of every run is saved
next to the results.
