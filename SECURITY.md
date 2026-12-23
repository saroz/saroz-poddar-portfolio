# Security

## Report a vulnerability

Please do not open a public issue. Use **Security → Report a vulnerability** on this repository's GitHub
page, which is private between you and the maintainer. Say what is affected, how to reproduce it and what
it allows. If you found a leaked password or key, say where it is, but do not include its value or try it.

Only the latest version on `main` is supported. The parts most worth checking are the contact form
(`public/api/`), the server rules (`public/.htaccess`) and the workflows in `.github/`. Please test against
your own copy, not the live site.

## What must never be in this repository

Git history is public and permanent, so this covers every commit, branch, issue, pull request, screenshot
and workflow log.

- Passwords, keys, tokens, and any `.env` file other than `.env.example`
- `config.php`, database dumps, backups and server logs
- Private email addresses, phone numbers, home addresses and identity documents
- Messages from the contact form, or anything else a visitor or client sent
- Client names, screenshots or figures without permission
- Paths and host names that show a person's computer or an internal network
- Photos that still hold location data

Secrets live in `.env` on your computer and in the `Prod` environment on GitHub. A name that starts with
`NEXT_PUBLIC_` is published in the pages, so it can never hold one. Use `example.com` in examples.

## How it is checked

| When | Check |
| --- | --- |
| On commit | `.githooks/pre-commit` scans the staged files. `pnpm install` switches it on |
| On build | `pnpm build` scans every file before it compiles |
| On push and pull request | CI builds, and gitleaks scans the whole history |

These find common patterns, not everything: a phone number or a client's name will pass. Read your diff.
For a false alarm, add `check-secrets: allow` in a comment on that line with the reason. Do not skip the
hook with `--no-verify`.

## If something leaks

1. **Replace it first.** Change the password or revoke the key at the service that issued it. Treat it as
   known from the moment it was pushed; deleting the commit does not undo that.
2. Look at that service's logs for use you do not recognise.
3. Remove it from the current files, and update `.env` and the GitHub secret with the new value.
4. If it is personal data, which cannot be replaced, remove it from the history with
   [git filter-repo](https://github.com/newren/git-filter-repo) and ask GitHub Support to clear cached views.
5. Tell the people affected.
6. Add a rule to `scripts/check-secrets.mjs` if it should have been caught.
