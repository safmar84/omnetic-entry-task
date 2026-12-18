// Runs PHP for the checkout this file is in, in a one-off container of the running backend image
// (decision 10.2). The agent uses it in an eval worktree, where `docker compose exec backend`
// would run the main checkout instead. Example: node evals/backend.mjs bin/phpunit
import {spawnSync} from 'node:child_process';
import {phpCommand, root} from './lib.mjs';

const [command, args] = phpCommand(root, process.argv.slice(2));
const result = spawnSync(command, args, {stdio: 'inherit'});
process.exit(result.status ?? 1);
