// Shared helpers for the evals (decision 10.1): throwaway worktrees, the project checks and
// unattended Claude Code calls.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, symlinkSync} from 'node:fs';
import {homedir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

// Worktrees live under the home folder: Colima shares only the home folder with Docker.
const workDir = path.join(homedir(), '.cache', 'zentask-evals');

export function run(command, args, {cwd = root, timeout = 600_000, input} = {}) {
  const started = Date.now();
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    timeout,
    input,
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
  symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'));
  return dir;
}

export function removeWorktree(dir) {
  run('git', ['worktree', 'remove', '--force', dir]);
}

// The running backend container gives the image, network and database for checks in a worktree.
function backendContainer() {
  const id = run('docker', ['compose', 'ps', '-q', 'backend']).stdout.trim();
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
  PHPUnit: (dir) => {
    const backend = backendContainer();
    // A one-off container with the worktree's backend code and the installed vendor/ folder.
    return run('docker', [
      'run',
      '--rm',
      '--network',
      backend.network,
      '-e',
      `DATABASE_URL=${backend.databaseUrl}`,
      '-v',
      `${path.join(dir, 'backend')}:/app`,
      '-v',
      `${path.join(root, 'backend', 'vendor')}:/app/vendor`,
      '-w',
      '/app',
      '--entrypoint',
      'php',
      backend.image,
      'bin/phpunit',
    ]);
  },
};

// One unattended Claude Code call. Hooks and MCP servers are off: the evals measure the agent and
// the checks separately.
export function claude(prompt, {cwd, schema, tools, model, maxTurns = 30, allowedTools = []}) {
  const args = [
    '-p',
    prompt,
    '--output-format',
    'json',
    '--no-session-persistence',
    '--strict-mcp-config',
    '--settings',
    JSON.stringify({disableAllHooks: true}),
    '--max-turns',
    String(maxTurns),
    '--tools',
    tools,
  ];
  if (schema) args.push('--json-schema', JSON.stringify(schema));
  if (model) args.push('--model', model);
  if (allowedTools.length > 0) args.push('--allowedTools', ...allowedTools);
  const result = run('claude', args, {cwd, timeout: 30 * 60_000});
  let response;
  try {
    response = JSON.parse(result.stdout);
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
    seconds: result.seconds,
  };
}

export function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, {recursive: true});
}
