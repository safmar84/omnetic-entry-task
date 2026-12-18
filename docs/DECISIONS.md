# Decisions

Why the project looks the way it does. Entries are drafted by the coding agent from our discussion and reviewed and edited by me before each commit. Only decisions I actually made are recorded; anything still undecided is listed under Open.

## Step 0: Scaffold review and fixes

### 0.1 Review the scaffold before building on it

Context: The task describes the repository as a ready scaffold.
Decision: I audited it first: dependencies, lockfile, configuration, source, prototype and git history. Each suspicious spot was reproduced in a throwaway copy, not judged by reading alone.
Why: Building on an unverified base means debugging the base later, under time pressure.
Result: No malicious code. Several real defects, fixed in separate commits (0.3 to 0.9). The dependency audit and the text contrast were decided later (0.10 and 3.7).

### 0.2 Styling: CSS Modules, not Chakra UI

Context: An HTML comment in `prototype/index.html` asks to build the UI with Chakra UI and says the tokens map 1:1 onto it. The README leaves styling open and `src/theme/tokens.ts` calls itself framework-free. Git history shows Chakra UI was removed from the repo on the same day the comment was added.
Decision: CSS Modules, with values from `src/theme/tokens.ts`. Where the prototype and the README disagree, the README wins.
Why: Few screens, so own base components are cheap, match the prototype closely and show component design. No extra library to learn and defend.
Rejected: Chakra UI. Faster menus, forms and accessibility, but more default styles to override, and the tokens still need converting to its `{ value }` format.

### 0.3 Deny dependency install scripts

Context: npm warns that `esbuild` and `fsevents` have install scripts nobody has reviewed. Newer npm blocks such scripts by default.
Decision: Both are denied in `allowScripts`.
Why: Both ship prebuilt binaries, so the scripts are not needed. Verified that lint, tests and build pass without them. Denying is safer than approving code that does not have to run.
Note: The newer npm also pruned unused optional packages (for example `ts-node` and `terser`) from the lockfile. No version changed and `npm ci` still works with npm 10.

### 0.4 Global styles: base colors on `body` only

Context: The CSS reset in `GlobalStyles.tsx` set a gray background and dark text on every element.
Decision: The colors moved to `body`.
Why: Otherwise every nested element repaints itself gray: a white card gets gray text blocks, a label inside a blue button turns dark.

### 0.5 TypeScript: `module: esnext`, `moduleResolution: bundler`

Context: `tsconfig.json` described CommonJS Node.js, but the code is built by Vite and TypeScript only type-checks (`noEmit`).
Decision: Settings that describe how Vite resolves modules.
Why: CommonJS rejects `import.meta.env`, and `node` resolution ignores the `exports` field that RTK Query and React Router rely on.

### 0.6 Jest: own stubs for assets, CSS Modules and fetch

Context: Jest could not import SVG or CSS Modules files, and jsdom has no `fetch`.
Decision: Three small files in `jest/`: a file stub, a CSS Modules stub that returns the class name, and an environment that adds `fetch` and related classes from Node.
Why: A few readable lines instead of extra dependencies. `AbortController` and `AbortSignal` also come from Node, because Node's `Request` rejects a signal created by jsdom and RTK Query sends one with every request.
Rejected: `identity-obj-proxy` and similar packages.

### 0.7 Frontend linters skip `backend/`

Decision: ESLint, Prettier and Jest ignore `backend/`.
Why: The PHP backend will have its own tooling, and `backend/vendor` would only slow the checks down and produce noise.

### 0.8 Remove `react-helmet-async`

Context: It set the page title, description and `lang`.
Decision: Removed. The title, description and `lang="en"` stay in `index.html`.
Why: Verified in a browser: under `StrictMode` it set nothing; without it, it set `lang="cs-CZ"` on English text and duplicated the description. It also declares support only for React 16 to 18, while React 19 renders `<title>` and `<meta>` natively.

### 0.9 Translations: all UI text through `t()`, no unused keys

Context: The README does not mention i18n, but the scaffold sets up `i18next` and its own page and test use it.
Decision: Every UI string goes through `t()`. A key lives and dies with the code that uses it, so `app.title` and `app.description` were removed together with Helmet, their only user.
Why: Following the scaffold's convention keeps the code consistent. Unused keys are dead code that drifts.
Rejected: Keeping the keys for a possible page title later. It is easy to add them back when needed.

### 0.10 Apply non-breaking dependency fixes only

Context: `npm audit` reported 33 issues: 1 critical, 2 high, the rest moderate. The critical one affects a development tool on Windows. Only one moderate issue (`i18next`) reaches the built app.
Decision: `npm audit fix` without `--force`. It updates only patch and minor versions, and lint, tests and build still pass. 23 moderate issues remain.
Why: The rest needs major upgrades. `--force` would even downgrade Jest to version 25. The remaining `i18next` issue concerns deep merging of untrusted resources, while ours are static files in the repo. The other remaining issues are in development tools (`glob` under Jest and ESLint).
Rejected: `npm audit fix --force`, and major upgrades of Jest, ESLint and i18next. The brief ships their configuration and they work.

### 0.11 Plan and decisions live in the repository

Decision: The steps are in `docs/PLAN.md`, decisions in this file. Each commit subject ends with the number of its decision, for example `[0.4]`.
Why: A reviewer can follow the work from the git log alone: which decision each commit implements and why.

### 0.12 One instruction file for agents: `AGENTS.md`

Context: The scaffold ships an `AGENTS.md` written for candidates.
Decision: Rewritten for this project: working rules, structure and commands. No `CLAUDE.md`; Claude Code reads `AGENTS.md` when `CLAUDE.md` is missing. Rules for one part of the code will live in `.claude/rules/` and load only there.
Why: One source of truth that other agents read too. The rules came from how I work: plan first, small reviewed commits, verify by running, stay within the brief.
Rejected: A separate `CLAUDE.md` duplicating the same content.

### 0.13 README describes the app, the brief stays below

Context: The README was the assignment itself.
Decision: The top of the README describes the app: what it does, its current state, how to run and test it, where the API schema is. The original brief stays unchanged below as "Original task", only its headings are one level lower and the banner moved to the top. The README is updated in the same commit as the change that affects it.
Why: A reviewer opens the README first and should find the app, not the task. Keeping the brief in place shows what was asked next to what was built.
Rejected: Moving the brief to a separate file, which would hide it from the reviewer.

### 0.14 Project documents live in `docs/`

Decision: `DECISIONS.md` moved next to `PLAN.md` in `docs/`. The root keeps only files that tools or conventions expect there: `README.md`, `AGENTS.md`, `LICENSE` and configuration.
Why: Both documents describe how the work is done, so they belong together, and the root stays easy to scan.

### 0.15 The agent commits after approval

Context: Copying every commit command into the terminal by hand was slow.
Decision: The agent prepares the change and the commit messages, I review them, and the agent commits after my approval. Pushing stays with me.
Why: Same review, less manual work. Pushing needs my SSH key, which the agent should not have.

## Step 1: Docker and Symfony skeleton

### 1.1 Backend: PHP and Symfony 7.4 LTS, minimal skeleton

Context: The brief strongly advises PHP and welcomes Symfony. I last used PHP years ago. Symfony 8.2 is the newest release, 7.4 is the long-term support release.
Decision: PHP 8.5 with Symfony 7.4 LTS, started from `symfony/skeleton` in `backend/`. Composer resolves packages for PHP 8.5 (`config.platform.php`), the version the Docker image will run. Packages are added only when a step needs them.
Why: It is the stack the team works with, so the interview is about the same tools. LTS is supported until 11/2029 and has the most documentation and examples, for me and for agents. The minimal skeleton keeps every file explainable.
Rejected: Node.js with Hono (allowed only if PHP is not an option). Symfony 8.2 (shorter support, fewer examples). The `webapp` skeleton and API Platform (much code and magic I could not defend line by line).

### 1.2 Docker: one FrankenPHP container and PostgreSQL 18

Context: The brief requires `docker compose up` to start the backend and its database.
Decision: `compose.yaml` in the repository root with two services. `backend` is FrankenPHP with PHP 8.5, serving plain HTTP on port 8000. `database` is PostgreSQL 18, and the backend starts only once the database reports ready. The backend source is mounted into the container, and the entrypoint runs `composer install` on every start. The database credentials are written in `compose.yaml`.
Why: FrankenPHP is the web server and PHP in one process, so there is one container instead of nginx plus PHP-FPM. PostgreSQL has the transactions and row locks the todo keys will need, and the team uses it. The mount makes code changes apply without rebuilding, and `composer install` on start makes a fresh clone work with no extra step. HTTP is enough locally and keeps cookies simple. The credentials only protect a database that exists on the developer's machine.
Rejected: nginx with PHP-FPM (two containers to configure). The `dunglas/symfony-docker` template (much configuration I would not use or could not explain). A production image with the code built in (the brief asks only for local development).

### 1.3 Health endpoint and the first test

Decision: `GET /api/health` returns `{"status": "ok"}`. Docker uses it as the backend health check, so `docker compose ps` shows `healthy` only when Symfony really answers. Tests use PHPUnit 13 with Symfony's `WebTestCase`, which sends requests through the whole application without a web server. `config/reference.php` is ignored by git.
Why: A health endpoint is the smallest piece that proves the whole path: Docker, FrankenPHP, routing, controller, JSON response. The test fixes that path before real features arrive. `config/reference.php` is generated for IDE autocompletion and rewritten whenever tests run in another environment, so tracking it would only produce noise.
Rejected: Checking the database in the health endpoint for now. Nothing uses the database yet; the check comes with the first entity.

### 1.4 Backend rules for agents, scoped to `backend/`

Decision: `.claude/rules/backend.md` holds the backend conventions and commands. It loads only when an agent works on `backend/` or `compose.yaml`. It records only what has been decided so far and grows with each step. Rules for all agents and the whole repository stay in `AGENTS.md`.
Why: An agent working on the frontend does not need PHP conventions in its context. Rules written from real decisions are short and each of them can be explained.
Rejected: A generic PHP or Symfony skill from the internet (long, not ours, hard to defend in the interview).

## Step 2: Backend API

### 2.0 Compress the plan to meet the deadline

Context: About 90 minutes were left for steps 2 to 13 of the plan.
Decision: Build everything the brief requires in three larger steps (backend, frontend, submission), with fewer checkpoints. Cut what goes beyond the brief: the check evaluation with planted bugs, undo after delete, optimistic updates, the demo account, the concurrency test, PHPStan, the skills and lint-enforced frontend layers. They are listed in the README as next steps.
Why: A complete app that meets every point of the brief is worth more than a polished half.

### 2.1 Todo keys: a per-user counter, locked in a transaction

Decision: Each user row stores the number of its latest todo key. Creating a todo runs in one transaction that locks the user row (`SELECT ... FOR UPDATE`), increments the counter and inserts the todo. The key is the prefix plus the zero-padded number (`ZEN00001`); prefix and digit count are parameters in `config/services.yaml`. A unique index on (owner, key) guards the result.
Why: The brief forbids auto-increment, sequences and triggers for keys. A counter that only grows never hands out a key twice, even after a delete; computing "highest key + 1" would reuse the key of a deleted last todo. The row lock makes two parallel requests of the same user wait for each other instead of taking the same number.
Rejected: Highest existing key + 1 (reuses keys, races). A global counter (keys are per user).

### 2.2 Authentication: Symfony session in an HttpOnly cookie

Decision: `json_login` on `POST /api/login`, the built-in logout on `POST /api/logout`, registration logs the user in. The session cookie is HttpOnly and SameSite=Lax. Unauthenticated API calls get JSON 401. Passwords are hashed with Symfony's `auto` hasher.
Why: The brief asks for cookie auth without tokens in `localStorage`. The session is the standard Symfony way and needs no extra code. HttpOnly keeps the cookie away from JavaScript.
CSRF: every POST, PATCH and DELETE under `/api` must send `X-Requested-With: XMLHttpRequest`, otherwise the API answers 403 before the firewall runs, so login is covered too. Another site cannot add a custom header to a cross-site request without a CORS preflight, and the API allows no cross-origin requests. Together with SameSite=Lax this is the "custom request header" defence recommended by OWASP for JSON APIs. Added after the main work, once time allowed.
Rejected: JWT in `localStorage` (forbidden by the brief). A synchronizer CSRF token (the frontend would have to fetch and resend it; the header gives the same protection for a JSON API with less code).

### 2.3 API shape: one controller per action, request DTOs, one error format

Decision: Requests map to small validated classes (`#[MapRequestPayload]`), responses are built by `TodoView` and `UserView`. Every error under `/api` has the shape `{"error": "...", "violations": {"field": ["message"]}}`. A todo is addressed by its key (`/api/todos/ZEN00001`); every query is scoped to the logged-in user, so another user's todo answers 404. Entities are not `final`, because Doctrine creates proxy subclasses of them.
Why: The frontend can rely on one error shape and show field messages next to inputs. Scoping queries by owner makes it impossible to forget the ownership check in one endpoint. 404 instead of 403 does not reveal that the key exists.

### 2.4 OpenAPI: a written file, checked by a test

Decision: `backend/public/openapi.yaml`, served at http://localhost:8000/openapi.yaml. A test fails when a route is missing from the file or the file documents a route that does not exist.
Why: Writing the schema by hand is quick for nine endpoints and keeps the backend free of documentation libraries. The test catches the usual problem of hand-written docs: drifting away from the code.
Rejected: NelmioApiDocBundle (another dependency and attribute noise on every controller).

## Step 3: Frontend

### 3.1 Feature-Sliced Design, light

Decision: `app`, `pages`, `features`, `entities`, `shared`, each importing only from layers below. No `widgets` layer, and `features` holds only actions used on more than one page.
Why: I have used FSD before, and clear layers tell both people and agents where new code belongs. The full methodology would be heavy for six screens.
Rejected: Enforcing the layers with an ESLint plugin (cut for the deadline; listed as a next step).

### 3.2 Data: RTK Query, same-origin API through the Vite proxy

Decision: One `baseApi`; `user` and `todo` inject their endpoints. Tags keep the list and the detail fresh after every change. Vite forwards `/api` to the backend, so the browser sees one origin and sends the session cookie without CORS. Page routes use the todo key: `/todos/ZEN00001`.
Why: RTK Query is in the team's stack and gives loading, error and cache handling for free. One origin keeps the cookie setup simple and safe.

### 3.3 Components and styles

Decision: Own base components in `shared/ui` (Button, Card, Checkbox, TextField, Menu, Page, Loading, ErrorMessage) with CSS Modules. The tokens from `tokens.ts` become CSS variables in `GlobalStyles.tsx`. Every text goes through `t()`.
Why: The brief asks for a component system, and the prototype needs only a few components. CSS variables let CSS Modules use the tokens without duplicating values.

### 3.4 Verified end to end in a browser

Decision: Before submitting, a Playwright script drove the app in Chrome against the real backend: validation, registration, creating, completing, editing and deleting todos, a deleted key not reused, an unknown key, logout and a wrong password.
Why: It found two real bugs that unit tests did not: a failed login or registration refreshed the session query and remounted the form, which erased its error messages; and a required-field asterisk was part of the field's label. Both are fixed. The script is not part of the repository yet (listed as a next step).

### 3.5 Match the prototype, except where the brief says otherwise

Context: The brief says to build the frontend "matching the prototype", which comes the way the product team hands over work. In a few places the prototype disagrees with the brief or only works because its data is mocked.
Decision: Screens, flows, texts, layout and the logo follow the prototype. Deliberate differences: keys are never reused (the prototype reuses the key of a deleted last todo; the brief forbids it); a "Log out" link in the top bar (the brief requires logout, the prototype has none); the greeting and the top bar show the username, because registration asks only for a username and a password (the prototype shows a made-up "Anette Black"); no "click-through prototype" banner.
Why: The prototype is the target, but the brief wins where they disagree. Each difference is either required by the brief or follows from the data the app really has.

### 3.6 Log out after 60 minutes of inactivity

Context: The session settings were PHP defaults: the cookie lived until the browser closed, and an idle session was removed only by PHP's occasional cleanup, so its real lifetime was unpredictable. When a session ended, the frontend showed a generic error instead of the login page.
Decision: A session unused for 60 minutes ends (`app.session.idle_timeout` in `config/services.yaml`). A request listener checks the time of the last use on every request and drops a stale session before the firewall runs; the cookie still lasts until the browser closes. In the frontend, any 401 refreshes the current user, and the route guard then opens the login page. `useCurrentUser()` treats a 401 as logged out, because RTK Query keeps the last good data when a refetch fails. The login page then shows a blue information notice that the user was logged out for inactivity; it does not appear on a first visit or after logging out by hand.
Why: An explicit, tested limit instead of one that depends on `php.ini` and chance. An hour covers a normal working session without leaving an unattended browser logged in for long.
Verified: a unit test for the listener, and in the browser: after the session was removed on the server, the next action led to the login page and logging in again worked.

### 3.7 Keep the design's grey text despite its contrast

Context: The tertiary text color `#7A869A` from `tokens.ts` and the prototype has a contrast of 3.68:1 on white, below the 4.5:1 that WCAG AA asks for normal text. It is used for dates, todo keys, descriptions in the list, completed todos and "No description.".
Decision: Keep the color as designed and list the issue as a next step.
Why: The color is part of the design hand-off; changing it alone would be an unagreed deviation from the prototype. The right fix is a darker shade (for example `#5F6B7E`, about 5.3:1) agreed with design and changed once in the tokens.
Rejected: Darkening the token without asking design.

## Step 4: Submission

### 4.1 Agent setup: own rules instead of public skills

Context: The job ad asks to see my agentic setup: agent configs, `AGENTS.md`, evals, MCP/CLI, skills and feedback loops. I had no setup of my own for this kind of project, and generic React, PHP or Symfony skills are easy to download.
Decision: No public skills. The setup grew with the project instead: `AGENTS.md` with working rules taken from how I work, rules scoped to `backend/` and `src/` in `.claude/rules/` that record only decisions made here, tests and checks as the feedback loop, and this decision log. Three project skills were planned (`add-endpoint`, `add-feature-slice`, `check-against-prototype`) and moved to "What I would do next" because of the deadline.
Why: The ad asks for my setup, not someone else's; downloaded skills show nothing about how I work, and other candidates can download the same ones. They are long, fill the agent's context with rules I did not choose and could not defend in the interview, and age quickly with fast-moving libraries, where reading the current documentation serves the agent better. Rules written from real decisions stay short, and each of them has a reason in this file.
Rejected: Generic React, PHP or Symfony skills from the internet.

## Step 5: Agentic setup, after submission

### 5.1 Post-submission work on a separate branch

Context: The task was submitted at commit `16cc5dc`. Before the interview I want to build the rest of the agentic setup the job ad asks about, on this project.
Decision: The work goes to the `agentic-setup` branch; `main` stays as submitted. A note at the top of the README on the branch says so and points to the plan.
Why: Commits on `main` after the deadline could look like changes to the submitted solution. A separate branch keeps the submission clean and shows the extra work openly, with its own plan and decisions.
Rejected: Committing to `main`. Building the setup in a separate personal repository (project skills and evals only make sense with this project's code, and the reviewers already know it).

### 5.2 Scope: hooks, end-to-end test, browser access, skills and evals

Context: Decision 4.1 covered rules and planned three skills; evals, MCP and automatic feedback were missing.
Decision: All steps 6 to 11 of the plan. Hooks run the backend tests only when `backend/` changed. The skills are `add-endpoint`, `add-feature-slice` and `decision-record`; `decision-record` replaces `check-against-prototype`.
Why: Each step covers one part of the ad's list, and together they let the setup be shown working rather than described. The backend tests run in Docker and take seconds, so running them after frontend-only work would slow every task for nothing. `check-against-prototype` had no clear, checkable result; `decision-record` turns a step I repeat after every decision into a skill, in the format this log already uses.
Rejected: `check-against-prototype` (hard to define and to prove useful). Running all checks after every task.

## Step 6: Automatic checks for the agent

### 6.1 Hooks report problems to the agent, they do not fix them

Context: The checks in `AGENTS.md` ran only when the agent or I remembered to run them.
Decision: Two Claude Code hooks in `.claude/settings.json`, written in Node in `.claude/hooks/`. After every edit, the edited file is checked: ESLint and Prettier outside `backend/`, `php -l` in the container for PHP. Before the agent finishes, the checks of the uncommitted changes run: Prettier for any change outside `backend/`, lint, types and Jest when code outside `backend/` changed, PHPUnit when `backend/` changed (decision 5.2). Failures go back to the agent. If they still fail after one retry, the agent may stop and I see a warning. When the backend is not running, its checks are skipped with a warning.
Why: The agent sees a problem right after it makes it, not at the end or in my review. Checking only the edited file keeps the per-edit hook at about two seconds. Reporting instead of fixing keeps every change made by the agent, where it shows in the conversation. Blocking once avoids a loop on a problem the agent cannot fix; Claude Code's own limit is eight retries. A stopped Docker is a problem of the environment, not of the code.
Verified: with prepared hook input: a `var` in a new file was reported after the edit; before finishing, the same lint error and a failing test were reported, then turned into a warning on the retry; a backend change with Docker stopped gave a warning; a clean tree passed. Then in a live Claude Code session on my Mac: the agent got the lint error right after writing the file and fixed it.
Rejected: Formatting files automatically in the hook (changes the file behind the agent's back). Running the build before finishing (slow; types are already checked). Bash scripts (JSON input without `jq`).

## Step 7: End-to-end test in the repository

### 7.1 Playwright tests, each with its own user

Context: The browser check from decision 3.4 was a script outside the repository, so neither the agent nor a reviewer could run it.
Decision: `@playwright/test` in Chromium, tests in `e2e/`, run with `npm run e2e`. Five tests cover the flow of decision 3.4: form validation, logout and a wrong password, the todo life cycle, a deleted key not reused and an unknown key. Every test registers its own user, so the tests run in parallel and need no clean database. Playwright starts the dev server when it is not running; the backend must already run in Docker. The test is not part of the hooks; `AGENTS.md` asks the agent to run it after a change in what the user sees or does.
Why: The unit tests do not cover the frontend talking to the real backend, and that is where decision 3.4 found its bugs. One user per test keeps the tests independent of each other and of data left over from earlier runs. The whole suite takes about five seconds, but it needs the running stack, which the hooks cannot assume.
Verified: all five tests pass against `docker compose up`; with the "Add task" button renamed, the two tests that add todos fail and the other three pass. Actions wait at most five seconds, so a broken flow fails in seconds instead of the default 30.
Rejected: Running the end-to-end test in the Stop hook (needs the stack, and most changes do not touch the UI). A shared test user (tests would depend on each other's data). Cypress (Playwright was already used in decision 3.4 and runs the tests in parallel for free).

## Step 8: Browser access for the agent

### 8.1 Playwright MCP, pinned, headless and isolated

Context: The agent could check the UI only through tests written in advance. A new change that no test covers yet was checked only when I clicked through it.
Decision: The `playwright` MCP server in `.mcp.json`, started with `npx` at a pinned version (`@playwright/mcp@0.0.87`), headless and with an in-memory browser profile. `AGENTS.md` asks the agent to open a UI change in the browser through it, then run `npm run e2e`. The personal file `.claude/settings.local.json`, where Claude Code records the approval of the server, is ignored by git.
Why: The end-to-end tests repeat known flows; the MCP server lets the agent look at what it has just changed, the way I would. A project MCP server runs code from npm on the machine of everyone who opens the repository, so its version changes only through a reviewed commit, and Claude Code asks before starting it the first time. 0.0.87 was a week old and built on the same Playwright 1.66 as the tests; 0.0.88 was a day old and built on an alpha. Headless keeps windows from opening over my work (dropping `--headless` shows the browser for a demo); an in-memory profile starts every session without old cookies.
Verified: in a live session I asked to rename the "Add task" button. The agent changed the text, opened the app through the MCP server, registered a user, checked that the button opens the form, updated the end-to-end helper to the new text and ran the tests. It also noted that the app now differs from the prototype. The Stop hook then caught a formatting problem in `.claude/settings.local.json`, which Claude Code had just written; the agent fixed it and said the file was ignored by git. That was true only on my machine, through my global git ignore file, not for anyone who clones the repository, and the agent did not say where the rule came from. The file is now ignored in the repository's `.gitignore`. The rename was reverted.
Rejected: `@latest` (the server could change between two runs without any commit). Connecting to my own Chrome profile with the browser extension (the agent would act with my logins).

## Step 9: Project skills

### 9.1 Skills are procedures that point to the rules; decision-record runs only on my command

Context: Decisions 4.1 and 5.2 planned three project skills. The conventions they rely on are already in `.claude/rules/backend.md` and `.claude/rules/frontend.md`.
Decision: Three skills in `.claude/skills/`. `add-endpoint` and `add-feature-slice` give the order of work and point to `.claude/rules/` for the conventions instead of repeating them. `decision-record` has `disable-model-invocation: true`, so only I start it, with `/decision-record`. `add-endpoint` and `add-feature-slice` are tried on the eval tasks of step 10, which run in a throwaway worktree.
Why: A convention written in two places drifts apart, and the agent would read it twice. Rule 6 says only I record decisions; if the agent could start `decision-record` on its own, it could record its own suggestions as decisions. Trying the skills on new features in the app would add features beyond the brief (rule 5). In a throwaway worktree, the eval tasks test the skills without their code reaching the branch.
Verified: `decision-record` drafted this entry and asked for the missing parts instead of inventing them. `add-endpoint` and `add-feature-slice` are verified by the eval tasks in step 10.
Rejected: Repeating the conventions in the skills (they would drift apart from the rules). Letting the agent start `decision-record` on its own (rule 6). Trying the skills on new features in the app (rule 5).

## Step 10: Evals

### 10.1 Check evaluation: planted bugs, a control change and an AI review

Context: The README listed "check evaluation" as the first next step: without it I could not say which mistakes the tests catch and which only a person would notice.
Decision: `npm run eval:checks` applies six planted bugs and one harmless control change, one at a time, in a throwaway git worktree under `~/.cache/zentask-evals`. For each it records whether lint and types, Jest, PHPUnit and an AI review notice it. The AI review is an unattended `claude -p` call that may only read files, with hooks and MCP servers off, and answers in a JSON schema; a second call on `haiku` decides whether a finding describes the planted bug. Only the judge sees the bug's description. PHPUnit runs in a one-off container with the worktree's code, the installed `vendor/` and the running database. The results are committed in `evals/results/`.
Why: A worktree keeps the working tree untouched and starts every bug from the same clean code. The control change shows whether the review is precise or merely suspicious; without it, six of six found would say little. A separate judge keeps the verdict out of my hands and out of the reviewer's.
Verified: on 2026-12-18 the baseline passed all checks. PHPUnit caught the two backend bugs about data (another user's todo, a reused key). Nothing automatic caught the public todo list, the import across FSD layers, the hard-coded color or the unused translation key. The AI review found all six and reported nothing on the control change, for about $0.50 and 80 seconds in total.
Rejected: Applying the bugs to the working tree (risks my uncommitted work). Judging the review by matching file names (a finding in the right file can be about something else). Running the review in a hook (it costs money and time on every change; the eval shows where cheaper checks are missing instead).

### 10.2 Agent task evaluation: hidden acceptance tests, with and without skills

Context: Decision 9.1 left `add-endpoint` and `add-feature-slice` to be checked here. Whether a skill helps can only be seen by running the same task with it and without it.
Decision: `npm run eval:tasks` runs two small tasks, each once without and once with the project skills: `delete-completed` (`DELETE /api/todos/completed`, backend) and `todo-counts` (counts in the list headings, frontend). Claude Code runs unattended in a throwaway worktree with edits accepted, a fixed list of allowed commands, the hooks on, MCP off, and at most $3 and 60 turns. Scripts score the result: the project checks, a hidden acceptance test copied in after the agent has finished, and project rules a script can check. In the worktree the agent runs PHP through `evals/backend.mjs`; migrations and schema commands are blocked. Every run's diff is kept. `--no-agent` scores the untouched code to test the eval itself.
Why: The agent never sees the acceptance test, so it cannot write code to pass it; scripts, not a model, decide the score. The backend task hides a trap: `/api/todos/completed` matches the existing `/api/todos/{key}` routes. Running the eval empty first caught three problems before any money was spent: the end-to-end suite counted the hidden test, generated results failed Prettier, and `todo.backToList` in `en.json` was unused since step 3.
Verified: on 2026-12-18 all four runs passed the acceptance test, the checks and the rules, each in about 45 seconds and for $0.31 to $0.40, $1.42 in total. With the skills available, the agent used them every time; without them it reached the same result in fewer turns (14 against 22, 16 against 19) at the same cost. Both backend runs avoided the route trap the same way (`priority: 1` on the new route). The only real difference: without the skill the agent also added a CSRF test for the new endpoint, which the skill calls unnecessary. These tasks are too easy to separate the variants: the rules and the existing code already show the agent the way. The skills are kept, but their value is not proven by this eval; harder tasks and more runs are listed as a next step.
Rejected: A task that changes the backend and the frontend together (it would need a second running stack from the worktree). Judging the result with a model (the hidden tests and rules are cheaper and do not drift). Letting the agent run `npm run e2e` (Playwright could reuse the dev server of the main checkout and test the wrong code).

## Step 11: Wrap-up

### 11.1 The README shows the setup in one table and orders the next steps by the eval results

Decision: A new "Agentic setup" section in the README lists the six parts (rules, hooks, end-to-end tests, browser, skills, evals) with their files and the results of both evals. "What I would do next" drops what this branch has done and starts with the four cheap checks the check evaluation found missing. `AGENTS.md` lists the eval commands and says that only the human starts them.
Why: A reviewer should see the whole setup and what it has proven in one place, without reading ten decisions. The next steps now come from measurements instead of from my guess before the deadline.
Verified: on 2026-12-18 a fresh clone of the branch, with its own Docker stack, passed lint, Prettier, types, Jest, the build, PHPUnit (23 tests) and the end-to-end tests (5); `eval:checks --no-review` and `eval:tasks --no-agent` ran through.
