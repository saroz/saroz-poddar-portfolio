// Runs after `pnpm install` (the "prepare" script): tells git to use the hooks in .githooks, so the
// secrets check runs before every commit. It changes this copy of the repository only, and leaves a
// hooks folder you have chosen yourself alone.

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

if (!process.env.CI && existsSync('.git')) {
  let current = '';
  try {
    current = git('config', '--get', 'core.hooksPath');
  } catch {
    // Not set.
  }
  try {
    if (!current) git('config', '--local', 'core.hooksPath', '.githooks');
    else if (current !== '.githooks') console.log(`Git hooks stay in ${current}. Run "pnpm check:secrets --staged" from your own pre-commit hook.`);
  } catch {
    console.log('Could not set up the pre-commit check. Run: git config core.hooksPath .githooks');
  }
}
