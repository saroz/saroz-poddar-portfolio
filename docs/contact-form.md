# Contact form

The site is a static export, so Next.js has no server to receive the form. `components/ContactForm.tsx`
posts to `/api/contact.php`, which checks the answers and emails them over SMTP with PHPMailer. When
sending fails, the form offers to open the answers as a ready-written email instead.

The host needs PHP 8.1 or newer with `mbstring`, `openssl`, `filter` and `json`. On a host without PHP the
form always shows the email fallback.

## Settings

No password or private address is in the repository. After a build, `scripts/write-contact-config.mjs`
writes the settings to `out/api/config.php` and copies the mail library beside it. `public/api/.htaccess`
blocks both from the web. **On nginx or another server that ignores `.htaccess`, block everything under
`/api/` except `contact.php` yourself.**

The names are the same in `.env` and in GitHub's `Prod` environment. They say Hostinger because the
original site is hosted there; any SMTP provider works.

| Name | Needed | What it is |
| --- | --- | --- |
| `HOSTINGER_SMTP_USER` | Yes | The mailbox the form logs in to and sends from |
| `HOSTINGER_SMTP_PASSWORD` | Yes | That mailbox's password |
| `CONTACT_TO` | No | Where enquiries are delivered. The mailbox itself when empty |
| `HOSTINGER_SMTP_HOST` | No | The mail server. Default `smtp.hostinger.com` |
| `HOSTINGER_SMTP_PORT` | No | Default `465` |
| `HOSTINGER_SMTP_SECURE` | No | Default `ssl` (port 465); `tls` for port 587; `none` for a local test server |

The deploy workflow passes only the first three. To change the server there, add the name to the `env:`
list of the "Write the contact form settings" step in `.github/workflows/deploy.yml`.

## Protection against spam and misuse

- A hidden field must stay empty, and the form must have been open for 3 seconds. A request that fails
  either is told "sent", and nothing is sent.
- 5 messages an hour from one address, and 30 an hour and 100 a day from everyone together (`PER_HOUR`,
  `SITE_PER_HOUR` and `SITE_PER_DAY` in `contact.php`). Addresses are kept only as salted hashes in the
  server's temp folder.
- The recipient is fixed and no confirmation goes to the visitor, so the form cannot send mail to other
  people. Line breaks are removed from one-line answers, so no email headers can be added.
- An attachment must be a PDF, `.docx`, text, Markdown, PNG, JPEG or WebP file of up to 5 MB. Files with
  macros or scripts are refused. It goes into the email and is never saved on the server. The list is in
  both `contact.php` and `ContactForm.tsx`; change them together.

## Try it locally

`pnpm dev` has no PHP, so the form reports a failure there. With PHP, Composer and
[Mailpit](https://mailpit.axllent.org) (a test inbox) installed, put this in `.env`:

```ini
HOSTINGER_SMTP_USER=you@example.com
HOSTINGER_SMTP_PASSWORD=
HOSTINGER_SMTP_HOST=127.0.0.1
HOSTINGER_SMTP_PORT=1026
HOSTINGER_SMTP_SECURE=none
```

Then:

```sh
composer install --working-dir=php    # once
pnpm build
pnpm contact:config                   # again after every build, which empties out/
mailpit --smtp 127.0.0.1:1026 --listen 127.0.0.1:8026
php -S 127.0.0.1:8799 -t out          # in a second terminal
```

Open <http://127.0.0.1:8799>, send the form and read the message at <http://127.0.0.1:8026>. With real
values in `.env` this sends real email.
