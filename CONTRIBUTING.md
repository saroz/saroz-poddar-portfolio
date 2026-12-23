# Contributing

Thank you for helping. Bug fixes, accessibility and performance improvements, clearer docs and corrections
to the glossary terms are all welcome. This is also somebody's personal site, so please open an issue before
starting on a new feature or a visual change. The biography, projects and other text in `content/` are not
open to edits, except for typos.

## Set up

```sh
pnpm install     # Node 24+, pnpm 11
pnpm dev
```

`pnpm install` points git at `.githooks/`, so every commit is checked for secrets. If you use your own hooks
folder, call `pnpm check:secrets --staged` from it.

## Before you open a pull request

```sh
pnpm lint
pnpm test
pnpm build
```

If you changed the contact form's PHP, also run `php -l` on it and send a message locally
([docs/contact-form.md](docs/contact-form.md)). For a visual change, look at it on a phone width, in both
themes, with the keyboard only and with reduced motion switched on.

## How the code is written

- Text goes in `content/resume.ts`, and names, addresses and links in `content/site.config.ts`. Components
  hold no wording of their own.
- Use the colour variables in `app/globals.css` rather than fixed colours.
- Dependencies are exact versions, and `lib/dependencies.test.ts` checks this. Please avoid adding one for
  something small.
- Pin GitHub Actions to a full commit, with the version in a comment.
- Comments say why, in plain English.

A glossary term is one line in `features/play/terms/<topic>.ts`; the tests check its format.

## Secrets and personal data

Never commit a password, a key or anyone's private details. [SECURITY.md](SECURITY.md) has the full policy
and what to do if it happens. Your commit email becomes public, so consider GitHub's
[no-reply address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address).

By contributing, you agree that your work is released under the [MIT licence](LICENSE).
