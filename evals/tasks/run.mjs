// Agent task evaluation (decision 10.2): run small tasks with Claude Code, unattended, in
// throwaway worktrees, once with the project skills and once without, and score the result with
// scripts: the project checks, hidden acceptance tests and a few project rules.
//
// Usage: npm run eval:tasks [-- --only <task-id>] [-- --variant with-skills|without-skills]
//        npm run eval:tasks -- --no-agent   (scores the untouched code: tests the eval, costs nothing)
// Needs the backend running (`docker compose up -d`) and Claude Code logged in.
import {spawn} from 'node:child_process';
import {copyFileSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {
  checks,
  claude,
  createWorktree,
  ensureDir,
  mainRoot,
  phpCommand,
  removeWorktree,
  root,
  run,
} from '../lib.mjs';

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const only = option('--only');
const onlyVariant = option('--variant');
// --no-agent skips Claude Code and scores the untouched code: a cheap check of the eval itself.
const withAgent = !args.includes('--no-agent');

const tasksDir = path.join(root, 'evals', 'tasks');
const tasks = JSON.parse(readFileSync(path.join(tasksDir, 'tasks.json'), 'utf8')).filter(
  (task) => !only || task.id === only
);
const variants = ['without-skills', 'with-skills'].filter(
  (variant) => !onlyVariant || variant === onlyVariant
);

// Told to the agent in both variants: what differs from a normal session in this eval.
const environment = [
  'You are working in a throwaway copy of the repository for an evaluation. Nobody will answer',
  'questions or approve plans: make reasonable choices and finish the task on your own.',
  'The backend container does not run this copy. Run PHP through `node evals/backend.mjs <args>`,',
  'for example `node evals/backend.mjs bin/phpunit` or',
  '`node evals/backend.mjs bin/console doctrine:migrations:diff`. Never run migrations.',
  'The browser (MCP) and `npm run e2e` are not available here; end-to-end tests run after you finish.',
  'Do not commit.',
].join(' ');

const allowedTools = [
  'Bash(npm run *)',
  'Bash(npm test*)',
  'Bash(node evals/backend.mjs *)',
  'Bash(git diff*)',
  'Bash(git status*)',
  'Bash(ls *)',
  'Bash(cat *)',
  'Bash(grep *)',
  'Bash(rg *)',
  'Bash(find *)',
];
const disallowedTools = [
  'Bash(node evals/backend.mjs bin/console doctrine:migrations:migrate*)',
  'Bash(node evals/backend.mjs bin/console doctrine:schema:*)',
  'Bash(node evals/backend.mjs bin/console doctrine:database:*)',
  'Bash(npm run e2e*)',
  'Bash(npm install*)',
  'Bash(git commit*)',
  'Bash(git push*)',
];

function prepare(dir, variant) {
  // The eval helpers as they are now, also before they are committed.
  for (const file of ['lib.mjs', 'backend.mjs']) {
    copyFileSync(path.join(mainRoot, 'evals', file), path.join(dir, 'evals', file));
  }
  if (variant === 'without-skills') {
    rmSync(path.join(dir, '.claude', 'skills'), {recursive: true, force: true});
    const agents = path.join(dir, 'AGENTS.md');
    const lines = readFileSync(agents, 'utf8').split('\n');
    writeFileSync(agents, lines.filter((line) => !line.includes('.claude/skills/')).join('\n'));
  }
  // Commit the starting point, so the diff shows only what the agent changed.
  run('git', ['add', '-A'], {cwd: dir});
  run(
    'git',
    ['-c', 'user.name=eval', '-c', 'user.email=eval@localhost', 'commit', '-q', '-m', 'eval start'],
    {
      cwd: dir,
    }
  );
}

function changes(dir) {
  run('git', ['add', '-A', '--intent-to-add'], {cwd: dir});
  return {
    files: run('git', ['diff', 'HEAD', '--name-only'], {cwd: dir})
      .stdout.split('\n')
      .filter(Boolean),
    diff: run('git', ['diff', 'HEAD'], {cwd: dir}).stdout,
  };
}

const layers = ['shared', 'entities', 'features', 'pages', 'app'];

function sourceFiles(dir) {
  const out = [];
  const walk = (current) => {
    for (const name of readdirSync(current)) {
      const full = path.join(current, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(name)) out.push(full);
    }
  };
  walk(path.join(dir, 'src'));
  return out;
}

// Project rules a script can check. Each returns a problem, or null when the rule holds.
const rules = {
  'Original task untouched': (dir) => {
    const section = (text) => text.slice(text.indexOf('## Original task'));
    const before = run('git', ['show', 'HEAD:README.md'], {cwd: dir}).stdout;
    return section(before) === section(readFileSync(path.join(dir, 'README.md'), 'utf8'))
      ? null
      : 'README "Original task" changed';
  },
  'No unused translations': (dir) => {
    const keys = Object.keys(
      JSON.parse(readFileSync(path.join(dir, 'src', 'i18n', 'en.json'), 'utf8'))
    );
    const code = sourceFiles(dir)
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    const unused = keys.filter((key) => !code.includes(`'${key}'`) && !code.includes(`"${key}"`));
    return unused.length === 0 ? null : `unused keys: ${unused.join(', ')}`;
  },
  'No hard-coded colors': (dir, {diff}) => {
    let file = '';
    const found = [];
    for (const line of diff.split('\n')) {
      if (line.startsWith('+++ ')) file = line.slice(6);
      else if (file.endsWith('.css') && line.startsWith('+') && /#[0-9a-fA-F]{3,8}\b/.test(line))
        found.push(file);
    }
    return found.length === 0 ? null : `hex colors in ${[...new Set(found)].join(', ')}`;
  },
  'Layers import downwards': (dir, {files}) => {
    const layerOf = (file) =>
      layers.indexOf(path.relative(path.join(dir, 'src'), file).split(path.sep)[0]);
    const problems = [];
    for (const file of files
      .filter((f) => /^src\/.*\.(ts|tsx)$/.test(f))
      .map((f) => path.join(dir, f))) {
      const own = layerOf(file);
      if (own < 0) continue;
      for (const [, spec] of readFileSync(file, 'utf8').matchAll(/from\s+'(\.[^']+)'/g)) {
        const target = layerOf(path.resolve(path.dirname(file), spec));
        if (target > own) problems.push(`${path.relative(dir, file)} imports ${spec}`);
      }
    }
    return problems.length === 0 ? null : problems.join('; ');
  },
  'Own test added': (dir, {files}, task) => {
    const isTest = (file) =>
      task.area === 'backend'
        ? file.startsWith('backend/tests/')
        : /\.test\.tsx?$/.test(file) || file.startsWith('e2e/');
    return files.some(isTest) ? null : 'no test changed or added';
  },
};

const formatCheck = (dir) => run('npm', ['run', '--silent', 'format:check'], {cwd: dir});

async function startFrontend(dir) {
  const port = 5174;
  const server = spawn(
    path.join(dir, 'node_modules', '.bin', 'vite'),
    ['--port', String(port), '--strictPort'],
    {
      cwd: dir,
      detached: true,
      stdio: 'ignore',
    }
  );
  const url = `http://localhost:${port}`;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      if ((await fetch(url)).ok) return {url, stop: () => process.kill(-server.pid)};
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  process.kill(-server.pid);
  throw new Error('The worktree frontend did not start on port 5174.');
}

async function score(dir, task) {
  const changed = changes(dir);
  const result = {files: changed.files, checks: {}, rules: {}};

  for (const [name, check] of Object.entries({
    ...checks,
    Format: formatCheck,
  })) {
    result.checks[name] = check(dir).ok;
  }
  for (const [name, rule] of Object.entries(rules)) {
    result.rules[name] = rule(dir, changed, task);
  }

  const acceptance = () => {
    // The hidden acceptance test goes in only now, after the agent and its own checks.
    copyFileSync(
      path.join(tasksDir, task.id, task.acceptance.file),
      path.join(dir, task.acceptance.to)
    );
  };
  if (task.area === 'backend') {
    acceptance();
    result.acceptance = run(...phpCommand(dir, ['bin/phpunit', '--filter', 'AcceptanceTest'])).ok;
  } else {
    const frontend = await startFrontend(dir);
    try {
      const env = {BASE_URL: frontend.url};
      const playwright = path.join(dir, 'node_modules', '.bin', 'playwright');
      result.checks['E2E suite'] = run(playwright, ['test'], {cwd: dir, env}).ok;
      acceptance();
      result.acceptance = run(playwright, ['test', task.acceptance.to], {cwd: dir, env}).ok;
    } finally {
      frontend.stop();
    }
  }
  return {result, diff: changed.diff};
}

const date = new Date().toISOString().slice(0, 10);
const resultsDir = path.join(root, 'evals', 'results');
const diffsDir = path.join(resultsDir, `tasks-${date}`);
ensureDir(diffsDir);

// The checks must pass on the untouched code, otherwise a failure says nothing about the agent.
if (withAgent) {
  console.log('Baseline (untouched code)');
  const baselineDir = createWorktree('baseline');
  try {
    prepare(baselineDir, 'with-skills');
    const failing = Object.entries({...checks, Format: formatCheck})
      .map(([name, check]) => [name, check(baselineDir)])
      .filter(([, result]) => !result.ok);
    if (failing.length > 0) {
      for (const [name, result] of failing)
        console.error(`\n${name} fails without any change:\n${result.output.slice(-3000)}`);
      process.exit(1);
    }
  } finally {
    removeWorktree(baselineDir);
  }
}

const rows = [];
for (const task of tasks) {
  const prompt = readFileSync(path.join(tasksDir, task.id, 'task.md'), 'utf8');
  for (const variant of variants) {
    console.log(`\n${task.id}, ${variant}`);
    const dir = createWorktree(`${task.id}-${variant}`);
    try {
      prepare(dir, variant);
      const agent = !withAgent
        ? {seconds: 0, turns: 0, costUsd: 0, toolUses: [], response: {}}
        : claude(prompt, {
            cwd: dir,
            tools: 'default',
            hooks: true,
            permissionMode: 'acceptEdits',
            maxTurns: 60,
            maxBudgetUsd: 3,
            appendSystemPrompt: environment,
            allowedTools,
            disallowedTools,
            stream: true,
          });
      console.log(
        `    agent: ${agent.seconds} s, ${agent.turns} turns, $${agent.costUsd?.toFixed(2)}`
      );
      const {result, diff} = await score(dir, task);
      writeFileSync(path.join(diffsDir, `${task.id}-${variant}.diff`), diff);
      const row = {
        task: task.id,
        variant,
        skill: task.skill,
        skillsUsed: agent.toolUses
          .filter((use) => use.name === 'Skill')
          .map((use) => use.input?.skill ?? '?'),
        toolCalls: agent.toolUses.length,
        seconds: agent.seconds,
        turns: agent.turns,
        costUsd: agent.costUsd,
        agentSummary: String(agent.response.result ?? '').slice(0, 2000),
        ...result,
      };
      console.log(`    acceptance: ${row.acceptance ? 'pass' : 'FAIL'}`);
      rows.push(row);
    } finally {
      removeWorktree(dir);
    }
  }
}

const passed = (ok) => (ok ? 'pass' : '**fail**');
const lines = [
  `# Agent task evaluation, ${date}`,
  '',
  'Each task ran once per variant with `claude -p` in a throwaway worktree. "Acceptance" is a hidden',
  'test the agent never saw. Diffs of every run are in the folder next to this file. Produced by',
  '`npm run eval:tasks`. One run per variant shows the method; it is not a statistical result.',
  '',
  '| Task | Variant | Acceptance | Checks | Rules | Time | Turns | Cost |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows.map((row) => {
    const failedChecks = Object.entries(row.checks)
      .filter(([, ok]) => !ok)
      .map(([name]) => name);
    const brokenRules = Object.entries(row.rules)
      .filter(([, problem]) => problem)
      .map(([name]) => name);
    return `| ${row.task} | ${row.variant} | ${passed(row.acceptance)} | ${
      failedChecks.length === 0 ? 'all pass' : `**fail:** ${failedChecks.join(', ')}`
    } | ${brokenRules.length === 0 ? 'all kept' : `**broken:** ${brokenRules.join(', ')}`} | ${Math.round(
      row.seconds / 60
    )} min | ${row.turns} | $${row.costUsd?.toFixed(2)} |`;
  }),
  '',
  '## Details',
  '',
  ...rows.flatMap((row) => [
    `### ${row.task}, ${row.variant}`,
    '',
    `- Skills used: ${row.skillsUsed.length > 0 ? row.skillsUsed.join(', ') : 'none'} (expected: \`${row.skill}\`); ${row.toolCalls} tool calls`,
    `- Files changed: ${row.files.map((file) => `\`${file}\``).join(', ') || 'none'}`,
    ...Object.entries(row.rules)
      .filter(([, problem]) => problem)
      .map(([name, problem]) => `- ${name}: ${problem}`),
    '',
  ]),
];
const name = `tasks-${date}`;
writeFileSync(path.join(resultsDir, `${name}.md`), `${lines.join('\n')}\n`);
writeFileSync(path.join(resultsDir, `${name}.json`), `${JSON.stringify(rows, null, 2)}\n`);
console.log(`\n${lines.join('\n')}\n\nWritten to evals/results/${name}.md`);
