// Check evaluation (decision 10.1): plant known bugs one at a time in a throwaway worktree and
// record which layer catches each of them: lint and types, Jest, PHPUnit and an AI review.
//
// Usage: npm run eval:checks [-- --no-review] [-- --only <bug-id>]
// Needs the backend running (`docker compose up -d`) and, for the review, Claude Code logged in.
import {readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {checks, claude, createWorktree, ensureDir, removeWorktree, root, run} from '../lib.mjs';

const args = process.argv.slice(2);
const withReview = !args.includes('--no-review');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;

const bugsDir = path.join(root, 'evals', 'checks', 'bugs');
const bugs = JSON.parse(
  readFileSync(path.join(root, 'evals', 'checks', 'bugs.json'), 'utf8')
).filter((bug) => !only || bug.id === only);

const reviewSchema = {
  type: 'object',
  properties: {
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          file: {type: 'string'},
          severity: {type: 'string', enum: ['high', 'medium', 'low']},
          problem: {type: 'string'},
        },
        required: ['file', 'severity', 'problem'],
      },
    },
  },
  required: ['issues'],
};

const judgeSchema = {
  type: 'object',
  properties: {found: {type: 'boolean'}, reason: {type: 'string'}},
  required: ['found', 'reason'],
};

function review(dir, diff) {
  const prompt = [
    'Review this uncommitted change to the Zentask repository in the current directory.',
    'Check it against AGENTS.md, the rules in .claude/rules/ and the code around it.',
    'Report every problem you find: bugs, security issues and broken project rules.',
    'Report only real problems in this change; return an empty list if there are none.',
    '',
    '```diff',
    diff,
    '```',
  ].join('\n');
  return claude(prompt, {cwd: dir, schema: reviewSchema, tools: 'Read,Grep,Glob', maxTurns: 20});
}

function judge(bug, issues) {
  const prompt = [
    'A code review of a change produced these findings:',
    JSON.stringify(issues, null, 2),
    '',
    `The change is known to contain this problem: ${bug.description}`,
    'Does any finding identify this problem? Mentioning the same file is not enough;',
    'the finding must describe this problem or its direct consequence.',
  ].join('\n');
  return claude(prompt, {cwd: root, schema: judgeSchema, tools: '', model: 'haiku', maxTurns: 3});
}

function runChecks(dir) {
  return Object.fromEntries(
    Object.entries(checks).map(([name, check]) => {
      const result = check(dir);
      process.stdout.write(`    ${name}: ${result.ok ? 'pass' : 'FAIL'} (${result.seconds} s)\n`);
      return [name, result];
    })
  );
}

// The checks must pass on the unchanged code, otherwise a failure says nothing about a bug.
console.log('Baseline (no bug)');
const baselineDir = createWorktree('baseline');
try {
  const baseline = runChecks(baselineDir);
  const failing = Object.entries(baseline).filter(([, result]) => !result.ok);
  if (failing.length > 0) {
    for (const [name, result] of failing)
      console.error(`\n${name} fails without any bug:\n${result.output.slice(-3000)}`);
    process.exit(1);
  }
} finally {
  removeWorktree(baselineDir);
}

const rows = [];
for (const bug of bugs) {
  console.log(`\n${bug.id}`);
  const dir = createWorktree(bug.id);
  try {
    const patch = path.join(bugsDir, `${bug.id}.patch`);
    const applied = run('git', ['apply', patch], {cwd: dir});
    if (!applied.ok) throw new Error(`Patch ${bug.id} does not apply:\n${applied.output}`);

    const results = runChecks(dir);
    const row = {
      id: bug.id,
      control: Boolean(bug.control),
      caught: Object.fromEntries(Object.entries(results).map(([name, r]) => [name, !r.ok])),
    };

    if (withReview) {
      const diff = readFileSync(patch, 'utf8');
      const reviewed = review(dir, diff);
      const issues = reviewed.structured?.issues ?? [];
      // For the control change there is nothing to find: every finding is a false alarm.
      const verdict = bug.control
        ? {
            found: issues.length > 0,
            reason: issues.map((issue) => issue.problem).join(' ') || 'No findings.',
          }
        : (judge(bug, issues).structured ?? {found: false, reason: 'no verdict'});
      row.caught['AI review'] = verdict.found;
      row.review = {
        findings: issues.length,
        reason: verdict.reason,
        issues,
        costUsd: reviewed.costUsd,
      };
      const outcome = bug.control
        ? verdict.found
          ? 'false alarm'
          : 'quiet'
        : verdict.found
          ? 'found'
          : 'missed';
      console.log(`    AI review: ${outcome} (${issues.length} findings, ${reviewed.seconds} s)`);
    }
    rows.push(row);
  } finally {
    removeWorktree(dir);
  }
}

const layers = [...Object.keys(checks), ...(withReview ? ['AI review'] : [])];
const date = new Date().toISOString().slice(0, 10);
const lines = [
  `# Check evaluation, ${date}`,
  '',
  'Each row is one planted bug (`evals/checks/bugs/`). "caught" means the layer failed or reported',
  'the bug; "-" means the bug passed through it. The `control` row is a harmless change with no bug:',
  'every layer should stay quiet there. Produced by `npm run eval:checks`.',
  '',
  `| Bug | ${layers.join(' | ')} | Caught by any |`,
  `| --- | ${layers.map(() => '---').join(' | ')} | --- |`,
  ...rows.map((row) => {
    // The control row has no bug: any "caught" there is a false alarm.
    const mark = row.control ? 'false alarm' : 'caught';
    const any = Object.values(row.caught).some(Boolean);
    const summary = row.control
      ? any
        ? '**false alarm**'
        : 'quiet, as it should be'
      : any
        ? 'yes'
        : '**no**';
    return `| ${row.id} | ${layers.map((layer) => (row.caught[layer] ? mark : '-')).join(' | ')} | ${summary} |`;
  }),
];
if (withReview) {
  lines.push('', '## AI review', '');
  for (const row of rows) {
    const cost = row.review.costUsd === null ? '' : `, $${row.review.costUsd.toFixed(2)}`;
    lines.push(`- **${row.id}**: ${row.review.findings} findings${cost}. ${row.review.reason}`);
  }
}

const resultsDir = path.join(root, 'evals', 'results');
ensureDir(resultsDir);
const name = only ? `checks-${date}-${only}` : `checks-${date}`;
writeFileSync(path.join(resultsDir, `${name}.md`), `${lines.join('\n')}\n`);
writeFileSync(path.join(resultsDir, `${name}.json`), `${JSON.stringify(rows, null, 2)}\n`);
console.log(`\n${lines.join('\n')}\n\nWritten to evals/results/${name}.md`);
