// Stops passwords, keys and private details from reaching the repository or the built site.
//   node scripts/check-secrets.mjs            every file git tracks or would add (`pnpm build` runs this)
//   node scripts/check-secrets.mjs --staged   only what is about to be committed (.githooks/pre-commit)
//
// It is a quick local check for the mistakes most likely here. CI also runs gitleaks over the whole
// history (.github/workflows/ci.yml). The value found is never printed, because CI logs are public.
// For a false alarm, put "check-secrets: allow" in a comment on that line and say why.

import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const allow = 'check-secrets: allow';
const maxSize = 2 * 1024 * 1024;

// Files that must not be committed whatever they contain.
const badFiles = [
  [/(^|\/)\.env(?!\.example$)(\.[^/]*)?$/, 'environment file (only .env.example belongs in git)'],
  [/\.(pem|key|p12|pfx|jks|keystore|ppk)$/i, 'key or certificate file'],
  [/(^|\/)id_(rsa|dsa|ecdsa|ed25519)$/, 'SSH private key'],
  [/(^|\/)(config\.php|\.ftp-deploy-sync-state\.json|\.netrc|\.npmrc|auth\.json)$/, 'file that usually holds a login'],
  [/\.(sql|sqlite|dump|bak)$/i, 'database or backup file'],
];

const badText = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/, 'GitHub token'],
  [/\b(AKIA|ASIA)[0-9A-Z]{16}\b/, 'AWS access key'],
  [/\bAIza[0-9A-Za-z_-]{35}/, 'Google API key'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'AI provider key'],
  [/\b[rs]k_live_[0-9A-Za-z]{16,}/, 'Stripe key'],
  [/\bxox[abprs]-[0-9A-Za-z-]{10,}/, 'Slack token'],
  [/\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"`<>${}]+:[^\s/@'"`<>${}]+@/i, 'login inside a URL'],
  // NAME=value and NAME: value, as in .env and YAML. References such as ${{ secrets.X }} are fine.
  [/^\s*(?:export\s+)?[A-Z0-9_]*(PASSWORD|PASSWD|SECRET|TOKEN|API_KEY|PRIVATE_KEY)\s*[=:]\s*['"]?(?!\$)[^\s'"#]{4,}/, 'secret with a value'],
  [/['"]?\b(password|passwd|secret|api_?key|access_?token)['"]?\s*(=>|=|:)\s*['"][^'"\s]{8,}['"]/i, 'secret with a value'],
  // Next.js puts every NEXT_PUBLIC_ value in the page.
  [/\bNEXT_PUBLIC_[A-Z0-9_]*(PASSWORD|SECRET|TOKEN|PRIVATE)/, 'secret in a NEXT_PUBLIC_ variable, which is published'],
  [/(\/Users\/|\/home\/|[A-Z]:\\+Users\\+)(?!(you|user|runner|name)\b)[A-Za-z0-9._-]+/, 'path that shows a user name'],
];

const email = /[A-Za-z0-9._%+-]+@((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})/g;
const exampleDomain = /(^|\.)(example\.(com|org|net)|users\.noreply\.github\.com)$/i;
// The one place for the address the site publishes, and lock files, which list package authors.
const emailsAllowedIn = /^(content\/site\.config\.ts|pnpm-lock\.yaml|php\/composer\.lock)$/;

/** The problems in one file, as { line, rule }. Line 0 is about the file itself. */
export function check(path, content) {
  const found = badFiles.filter(([pattern]) => pattern.test(path)).map(([, rule]) => ({ line: 0, rule }));
  if (content.includes('\0')) return found;
  content.split('\n').forEach((text, index) => {
    if (text.includes(allow)) return;
    for (const [pattern, rule] of badText) if (pattern.test(text)) found.push({ line: index + 1, rule });
    if (emailsAllowedIn.test(path)) return;
    for (const [, domain] of text.matchAll(email)) {
      if (!exampleDomain.test(domain)) found.push({ line: index + 1, rule: 'email address (use example.com, or content/site.config.ts for the public one)' });
    }
  });
  return found;
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

function main() {
  const staged = process.argv.includes('--staged');
  let paths;
  try {
    const list = staged ? git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z') : git('ls-files', '-co', '--exclude-standard', '-z');
    paths = [...new Set(list.split('\0').filter(Boolean))];
  } catch (error) {
    // A hook must not pass because the check could not run; a build from a downloaded archive may.
    if (staged) throw error;
    console.log('Secrets check skipped: this folder is not a git repository.');
    return;
  }

  const problems = [];
  for (const path of paths) {
    let content = '';
    try {
      // Staged text is read from git, since the file on disk may differ from what will be committed.
      if (staged) content = git('show', `:${path}`);
      else if (statSync(path).size <= maxSize) content = readFileSync(path, 'utf8');
    } catch (error) {
      if (staged) throw error;
      continue; // Deleted on disk but not yet in git.
    }
    for (const { line, rule } of check(path, content)) problems.push(`  ${path}${line ? `:${line}` : ''}  ${rule}`);
  }

  if (problems.length) {
    console.error(`Secrets check: ${problems.length} problem(s). Nothing below should be public:\n${problems.join('\n')}`);
    console.error('\nRemove it, or see "If something leaks" in SECURITY.md if it was already pushed.');
    process.exit(1);
  }
  console.log(`Secrets check: ${paths.length} files, nothing found.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
