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
