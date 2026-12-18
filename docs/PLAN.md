# Plan

Work is split into small steps. Each step is reviewed and discussed before it is committed.
Commit subjects end with the number of the decision they implement (for example `[1.3]`),
matching [DECISIONS.md](./DECISIONS.md).

## Steps

- [x] **0. Scaffold review and fixes**
  - Plan, decision log, agent instructions.
  - Done when: lint, format, types, tests and build pass.

### Backend

- [x] **1. Docker and Symfony skeleton**
  - `/api/health`, backend agent rules.
  - Done when: `docker compose up` answers the health check.
- [x] **2. Backend API**
  - Users, cookie session auth, todos with keys, ownership, tests, OpenAPI.
  - Done when: the backend tests pass in Docker.

### Frontend

- [x] **3. Frontend**
  - Login, register, list with quick actions, detail, create and edit, against the API.
  - Done when: the app works end to end against `docker compose up`.

### Finish

- [x] **4. Submission**
  - README, decisions, check on a clean clone.
  - Done when: the submission checklist in `README.md` passes.

## Notes

- The deadline left about 90 minutes after step 1, so steps 2 to 13 of the first plan were merged
  into the three steps above. What was cut is listed in `README.md` under "What I would do next".

## After submission: agentic setup

The task was submitted at commit `16cc5dc` on `main`. The steps below were done afterwards, on the
`agentic-setup` branch, as preparation for the interview. `main` stays as submitted.

The job ad asks to see an agentic setup: agent configs, `AGENTS.md`, evals, MCP/CLI, skills and
feedback loops. Decision 4.1 covered the rules and planned three skills; the steps below build the
rest on this project, so every part can be shown working on code the reviewers know.

- [ ] **5. Branch and plan**
  - This plan, a note at the top of `README.md` that the branch is post-submission work.
  - Done when: the plan and its decisions are reviewed.
- [x] **6. Automatic checks for the agent (hooks)**
  - After the agent edits a file: lint and format check of that file. Before the agent finishes:
    the checks of the part it changed; backend tests run only when `backend/` changed.
  - Done when: a deliberate lint error and a failing test are reported back to the agent without
    being asked.
- [x] **7. End-to-end test in the repository**
  - The Playwright flow from decision 3.4 as a committed test with one command to run it.
  - Done when: the test passes against `docker compose up` and fails on a broken flow.
- [x] **8. Browser access for the agent (Playwright MCP)**
  - The Playwright MCP server in `.mcp.json`, so the agent can open the app and check a UI change
    itself.
  - Done when: the agent verifies a small UI change in the browser on its own.
- [x] **9. Project skills**
  - `add-endpoint` and `add-feature-slice` planned in decision 4.1, and `decision-record` in place
    of `check-against-prototype` (decision 5.2), written from the conventions of this project.
  - Done when: `decision-record` has been used on a real decision; the other two are run by the
    eval tasks of step 10.
- [x] **10. Evals**
  - Check evaluation ("What I would do next", item 1): plant typical bugs and measure which of them
    the tests, the hooks and an AI review catch.
  - Agent task eval: a few small tasks run without supervision (`claude -p` in a clean worktree),
    scored by a script, run before and after the skills.
  - Done when: both evals run with one command each and their results are recorded.
- [x] **11. Wrap-up**
  - `AGENTS.md`, `README.md` and the decision log describe the setup; "What I would do next" is
    updated.
  - Done when: a clean clone of the branch passes all checks and the evals run.
