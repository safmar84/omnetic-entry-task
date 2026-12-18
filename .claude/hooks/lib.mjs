// Shared helpers for the agent hooks (decision 6.1).
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

export function readInput() {
  return JSON.parse(readFileSync(0, 'utf8'));
}

export function projectRoot(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd;
}

// Runs a command in the project root and returns its exit code and combined output.
export function run(root, command, args) {
  const result = spawnSync(command, args, {cwd: root, encoding: 'utf8'});
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  return {ok: result.status === 0, output: result.error ? String(result.error) : output};
}

export function lastLines(text, count = 40) {
  const lines = text.split('\n');
  return lines.length > count ? ['...', ...lines.slice(-count)].join('\n') : text;
}

export function backendRunning(root) {
  const {ok, output} = run(root, 'docker', ['compose', 'ps', '--status', 'running', '--services']);
  return ok && output.split('\n').includes('backend');
}
