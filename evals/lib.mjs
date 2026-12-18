// Shared helpers for the evals (decision 10.1): throwaway worktrees, the project checks and
// unattended Claude Code calls.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, symlinkSync} from 'node:fs';
import {homedir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

// The main checkout, also when this file runs from a worktree: it holds node_modules, vendor/ and
// the Docker Compose project of the running backend.
export const mainRoot = path.dirname(
  spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: root,
    encoding: 'utf8',
  }).stdout.trim()
);

// Worktrees live under the home folder: Colima shares only the home folder with Docker.
const workDir = path.join(homedir(), '.cache', 'zentask-evals');

export function run(command, args, {cwd = root, timeout = 600_000, input, env} = {}) {
  const started = Date.now();
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    timeout,
    input,
    env: env ? {...process.env, ...env} : process.env,
    maxBuffer: 64 * 1024 * 1024,
  });
  return {
    ok: result.status === 0,
    output: result.error ? String(result.error) : `${result.stdout ?? ''}${result.stderr ?? ''}`,
    stdout: result.stdout ?? '',
    seconds: Math.round((Date.now() - started) / 100) / 10,
  };
}

// A clean copy of HEAD with the repository's installed dependencies linked in.
export function createWorktree(name) {
  mkdirSync(workDir, {recursive: true});
  const dir = path.join(workDir, `${name}-${Date.now()}`);
  const added = run('git', ['worktree', 'add', '--detach', dir, 'HEAD']);
  if (!added.ok) throw new Error(`git worktree add failed:\n${added.output}`);
  symlinkSync(path.join(mainRoot, 'node_modules'), path.join(dir, 'node_modules'));
  return dir;
}

export function removeWorktree(dir) {
  run('git', ['worktree', 'remove', '--force', dir]);
}

// The running backend container gives the image, network and database for checks in a worktree.
function backendContainer() {
  const id = run('docker', ['compose', 'ps', '-q', 'backend'], {cwd: mainRoot}).stdout.trim();
  if (!id) throw new Error('The backend is not running. Start it with `docker compose up -d`.');
  const inspect = (format) => run('docker', ['inspect', '-f', format, id]).stdout.trim();
  return {
    image: inspect('{{.Config.Image}}'),
    network: inspect('{{range $name, $_ := .NetworkSettings.Networks}}{{$name}}{{end}}'),
    databaseUrl: inspect('{{range .Config.Env}}{{println .}}{{end}}')
      .split('\n')
      .find((line) => line.startsWith('DATABASE_URL='))
      ?.slice('DATABASE_URL='.length),
  };
}

export const checks = {
  'Lint + types': (dir) => {
    const lint = run('npm', ['run', '--silent', 'lint'], {cwd: dir});
    if (!lint.ok) return lint;
    return run('npm', ['run', '--silent', 'typecheck'], {cwd: dir});
  },
  Jest: (dir) => run('npm', ['test', '--silent'], {cwd: dir}),
  PHPUnit: (dir) => run(...phpCommand(dir, ['bin/phpunit'])),
};

// `docker run` arguments for PHP in a one-off container with the backend code of `dir`, the
// installed vendor/ folder of the main checkout and the database of the running backend.
export function phpCommand(dir, args) {
  const backend = backendContainer();
  return [
    'docker',
    [
      'run',
      '--rm',
      '--network',
      backend.network,
      '-e',
      `DATABASE_URL=${backend.databaseUrl}`,
      '-v',
      `${path.join(dir, 'backend')}:/app`,
      '-v',
      `${path.join(mainRoot, 'backend', 'vendor')}:/app/vendor`,
      '-w',
      '/app',
      '--entrypoint',
      'php',
      backend.image,
      ...args,
    ],
  ];
}

// One unattended Claude Code call. MCP servers are always off; hooks are off unless `hooks` is set.
export function claude(
  prompt,
  {
    cwd,
    schema,
    tools,
    model,
    maxTurns = 30,
    hooks = false,
    permissionMode,
    allowedTools = [],
    disallowedTools = [],
    appendSystemPrompt,
    maxBudgetUsd,
    stream = false,
  }
) {
  // stream-json also reports every tool call, which shows whether the agent used a skill.
  const args = [
    '-p',
    prompt,
    '--output-format',
    stream ? 'stream-json' : 'json',
    ...(stream ? ['--verbose'] : []),
    '--no-session-persistence',
    '--strict-mcp-config',
    '--max-turns',
    String(maxTurns),
    '--tools',
    tools,
  ];
  if (!hooks) args.push('--settings', JSON.stringify({disableAllHooks: true}));
  if (schema) args.push('--json-schema', JSON.stringify(schema));
  if (model) args.push('--model', model);
  if (permissionMode) args.push('--permission-mode', permissionMode);
  if (appendSystemPrompt) args.push('--append-system-prompt', appendSystemPrompt);
  if (maxBudgetUsd) args.push('--max-budget-usd', String(maxBudgetUsd));
  if (disallowedTools.length > 0) args.push('--disallowedTools', ...disallowedTools);
  if (allowedTools.length > 0) args.push('--allowedTools', ...allowedTools);
  const result = run('claude', args, {cwd, timeout: 30 * 60_000});
  let response;
  const toolUses = [];
  try {
    if (stream) {
      const events = result.stdout
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line));
      for (const event of events) {
        for (const part of event.type === 'assistant' ? (event.message?.content ?? []) : []) {
          if (part.type === 'tool_use') toolUses.push({name: part.name, input: part.input});
        }
      }
      response = events.findLast((event) => event.type === 'result');
      if (!response) throw new Error('no result event');
    } else {
      response = JSON.parse(result.stdout);
    }
  } catch {
    throw new Error(`claude returned no JSON:\n${result.output.slice(-2000)}`);
  }
  let structured = response.structured_output;
  if (schema && structured === undefined) {
    try {
      structured = JSON.parse(response.result);
    } catch {
      structured = undefined;
    }
  }
  return {
    response,
    structured,
    costUsd: response.total_cost_usd ?? null,
    turns: response.num_turns ?? null,
    toolUses,
    seconds: result.seconds,
  };
}

export function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, {recursive: true});
}
