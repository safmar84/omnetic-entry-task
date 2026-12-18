// PostToolUse hook: checks the one file the agent has just written (decision 6.1).
// Exit code 2 sends the problems back to the agent; the edit itself stays.
import path from 'node:path';
import {backendRunning, lastLines, projectRoot, readInput, run} from './lib.mjs';

const input = readInput();
const root = projectRoot(input);
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const file = path.relative(root, path.resolve(root, filePath));
if (file.startsWith('..') || path.isAbsolute(file)) process.exit(0);

const extension = path.extname(file);
const checks = [];

if (file.startsWith('backend/')) {
  if (extension === '.php' && backendRunning(root)) {
    const inContainer = file.slice('backend/'.length);
    checks.push(['docker', ['compose', 'exec', '-T', 'backend', 'php', '-l', inContainer]]);
  }
} else {
  if (['.ts', '.tsx', '.js', '.jsx'].includes(extension)) {
    checks.push(['node_modules/.bin/eslint', ['-c', '.eslintrc.json', file]]);
  }
  if (
    ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.json', '.md', '.yaml', '.yml'].includes(
      extension
    )
  ) {
    checks.push(['node_modules/.bin/prettier', ['--check', file]]);
  }
}

const failures = checks
  .map(([command, args]) => ({command: [command, ...args].join(' '), ...run(root, command, args)}))
  .filter((result) => !result.ok);

if (failures.length > 0) {
  const report = failures.map((f) => `$ ${f.command}\n${lastLines(f.output)}`).join('\n\n');
  process.stderr.write(`Checks failed for ${file}. Fix them before going on.\n\n${report}\n`);
  process.exit(2);
}
