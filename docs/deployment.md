# Deployment

## Hostinger, through GitHub Actions

`.github/workflows/deploy.yml` runs on every push to `main`. It tests, builds, adds the contact form's
settings and uploads the changed files in `out/` over FTPS.

Create an environment named **Prod** under *Settings → Environments*, and limit it to the `main` branch.

**Secrets**

| Name | Needed | What it is |
| --- | --- | --- |
| `HOSTINGER_FTP_HOST`, `HOSTINGER_FTP_USER`, `HOSTINGER_FTP_PASSWORD` | Yes | From hPanel → Files → FTP Accounts. The account should open in `public_html` |
| `HOSTINGER_SMTP_USER`, `HOSTINGER_SMTP_PASSWORD` | For the form | See [contact-form.md](contact-form.md) |
| `CONTACT_TO` | No | Where enquiries go |

**Variables** (public values): the `NEXT_PUBLIC_SITE_*` names in [customising.md](customising.md), and
`NEXT_PUBLIC_UMAMI_ID`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID` for statistics. All are optional.

Without the FTP secrets, as in a new fork, the run gives a warning and uploads nothing. Without the mail
secrets the site deploys and the form offers an email instead.

## Another host

Run `pnpm build` and upload `out/`. Set `NEXT_PUBLIC_BASE_PATH` if the site lives in a sub-folder.

`public/.htaccess` holds the redirects, security headers and cache rules, and works only on Apache and
LiteSpeed. Elsewhere, set the same headers in your host's own format. If you add a statistics tool or any
other outside script, add its address to the `Content-Security-Policy` line, or browsers will block it.

## Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request, with no secrets: types, tests and build;
PHP syntax, a live request to the endpoint and known vulnerabilities in the mail library; and gitleaks over
the whole history. To enforce it, protect `main` and require its three jobs.
