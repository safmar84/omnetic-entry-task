// Stop hook: before the agent finishes, runs the checks of the parts it changed (decision 6.1).
// Blocks once with the failures; if they are still there after one retry, lets the agent stop
// and warns the human instead of looping.
import {backendRunning, lastLines, projectRoot, readInput, run} from './lib.mjs';

const input = readInput();
const root = projectRoot(input);

const changed = [
  ...run(root, 'git', ['diff', '--name-only', 'HEAD']).output.split('\n'),
  ...run(root, 'git', ['ls-files', '--others', '--exclude-standard']).output.split('\n'),
].filter(Boolean);
if (changed.length === 0) process.exit(0);

const outsideBackend = changed.filter((file) => !file.startsWith('backend/'));
const codeOutsideBackend = outsideBackend.filter((file) => !file.endsWith('.md'));
const backendChanged = changed.length > outsideBackend.length;

const checks = [];
const warnings = [];

if (outsideBackend.length > 0) {
  checks.push(['npm', ['run', '--silent', 'format:check']]);
}
if (codeOutsideBackend.length > 0) {
  checks.push(['npm', ['run', '--silent', 'lint']]);
  checks.push(['npm', ['run', '--silent', 'typecheck']]);
  checks.push(['npm', ['test', '--silent']]);
}
if (backendChanged) {
  if (backendRunning(root)) {
    checks.push(['docker', ['compose', 'exec', '-T', 'backend', 'php', 'bin/phpunit']]);
  } else {
    warnings.push(
      'Backend tests not run: the backend is not running. Start it with `docker compose up -d`.'
    );
  }
}

const failures = checks
  .map(([command, args]) => ({command: [command, ...args].join(' '), ...run(root, command, args)}))
  .filter((result) => !result.ok);

if (failures.length > 0 && !input.stop_hook_active) {
  const report = failures.map((f) => `$ ${f.command}\n${lastLines(f.output)}`).join('\n\n');
  process.stderr.write(`Checks failed. Fix them before finishing.\n\n${report}\n`);
  process.exit(2);
}

if (failures.length > 0) {
  const commands = failures.map((f) => f.command).join(', ');
  warnings.push(`Checks still fail after one retry: ${commands}. Run them to see why.`);
}
if (warnings.length > 0) {
  process.stdout.write(JSON.stringify({systemMessage: warnings.join(' ')}));
}
