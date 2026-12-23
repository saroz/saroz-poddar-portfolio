// Gives public/api/contact.php the two things it needs that are not in the repository, by writing them
// into the built site (out/api/):
//   phpmailer/   the PHPMailer classes, copied from php/vendor (run `composer install` in php/ first)
//   config.php   the mail settings, read from environment variables, and the site's name (site.config.ts)
// The deploy workflow runs this after the build with the values from GitHub secrets. On your computer,
// `pnpm contact:config` runs it with the values from .env. The names are listed in .env.example.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../content/site.config.ts';

const api = join('out', 'api');
const classes = join('php', 'vendor', 'phpmailer', 'phpmailer', 'src');
const onGitHub = Boolean(process.env.GITHUB_ACTIONS);

// On GitHub a problem is a warning on the run, and the site still deploys: the form then reports a
// failure and offers to open an email instead. On your computer it is an error.
function stop(message) {
  console.log(onGitHub ? `::warning::${message}` : `Not written: ${message}`);
  process.exit(onGitHub ? 0 : 1);
}

if (!existsSync(join(api, 'contact.php'))) stop('out/api/contact.php is missing. Run `pnpm build` first.');
if (!existsSync(classes)) stop('php/vendor is missing. Run `composer install` in the php folder first.');

const env = (name, fallback = '') => (process.env[name] ?? '').trim() || fallback;
const user = env('HOSTINGER_SMTP_USER');
const config = {
  host: env('HOSTINGER_SMTP_HOST', 'smtp.hostinger.com'),
  port: Number(env('HOSTINGER_SMTP_PORT', '465')),
  // 'ssl' for port 465, 'tls' for port 587, 'none' for a local test server.
  secure: env('HOSTINGER_SMTP_SECURE', 'ssl').replace(/^none$/i, ''),
  user,
  password: process.env.HOSTINGER_SMTP_PASSWORD ?? '',
  // Enquiries go to the mailbox itself unless CONTACT_TO names another address.
  to: env('CONTACT_TO', user),
  // For the text of the email: the name in its header, the link in its footer, the date's time zone.
  site_name: site.shortName,
  site_url: site.url,
  time_zone: site.timeZone,
};

if (!config.user) stop('HOSTINGER_SMTP_USER is not set, so the contact form cannot send.');
if (!Number.isInteger(config.port) || config.port < 1) stop('HOSTINGER_SMTP_PORT is not a port number.');
// Only a local test server (Mailpit) takes mail without a password.
if (!config.password && config.secure) stop('HOSTINGER_SMTP_PASSWORD is not set, so the contact form cannot send.');

// A PHP single-quoted string: only \ and ' need a backslash, so any password is written as it is.
const php = (value) => (typeof value === 'number' ? String(value) : `'${value.replace(/[\\']/g, '\\$&')}'`);
const lines = Object.entries(config).map(([key, value]) => `    '${key}' => ${php(value)},`);
writeFileSync(join(api, 'config.php'), `<?php\nreturn [\n${lines.join('\n')}\n];\n`);

mkdirSync(join(api, 'phpmailer'), { recursive: true });
for (const file of readdirSync(classes).filter((name) => name.endsWith('.php'))) {
  cpSync(join(classes, file), join(api, 'phpmailer', file));
}

// Never print the password or the addresses: this output is kept in the workflow log.
console.log(`Contact form: wrote ${join(api, 'config.php')} and the mail library.`);
