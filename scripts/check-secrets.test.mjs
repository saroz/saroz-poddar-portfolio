import { describe, expect, it } from 'vitest';
import { check } from './check-secrets.mjs';

// Fake values are put together from pieces, so that this file does not set off the check itself.
const at = '@';
const rules = (path, content = '') => check(path, content).map((problem) => problem.rule);

describe('check-secrets', () => {
  it.each(['.env', '.env.local', 'php/.env.production', 'server.pem', 'out/api/config.php', 'backup.sql'])('refuses the file %s', (path) => {
    expect(rules(path)).toHaveLength(1);
  });

  it.each(['.env.example', 'app/page.tsx', 'next.config.ts'])('accepts the file %s', (path) => {
    expect(rules(path)).toEqual([]);
  });

  it.each([
    ['private key', `-----BEGIN RSA ${'PRIVATE'} KEY-----`],
    ['GitHub token', `const t = "ghp_${'a1'.repeat(18)}"`],
    ['AWS access key', `AKIA${'A1B2'.repeat(4)}`],
    ['login inside a URL', `ftp://me:${'hunter22'}${at}ftp.example.com`],
    ['value in .env.example', `HOSTINGER_SMTP_${'PASSWORD'}=hunter22`],
    ['value in code', `$config = ['${'password'}' => 'hunter2222'];`],
    ['published secret', `NEXT_PUBLIC_MAIL_${'PASSWORD'}`],
    ['home folder', `C:\\${'Users'}\\maya\\portfolio`],
    ['real email', `write to maya${at}company.io`],
  ])('finds a %s', (_name, line) => {
    expect(check('docs/a.md', `first line\n${line}`).map((problem) => problem.line)).toContain(2);
  });

  it.each([
    'HOSTINGER_SMTP_PASSWORD=',
    '          HOSTINGER_SMTP_PASSWORD: ${{ secrets.HOSTINGER_SMTP_PASSWORD }}',
    "password: process.env.HOSTINGER_SMTP_PASSWORD ?? '',",
    `you${at}example.com`,
    'http://127.0.0.1:8799/',
  ])('accepts %s', (line) => {
    expect(rules('docs/a.md', line)).toEqual([]);
  });

  it('allows the public address in site.config.ts, and a line marked as allowed', () => {
    const line = `email: 'maya${at}company.io'`;
    expect(rules('content/site.config.ts', line)).toEqual([]);
    expect(rules('docs/a.md', `${line} // check-secrets: allow (made up)`)).toEqual([]);
  });

  it('never returns the value it found', () => {
    expect(JSON.stringify(check('a.md', `maya${at}company.io`))).not.toContain('maya');
  });
});
