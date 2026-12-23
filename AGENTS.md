# Guide for coding agents

A static portfolio site: Next.js 16 App Router with `output: 'export'`, React 19, TypeScript, Tailwind v4.
There is no Node server in production. The only server code is `public/api/contact.php`.

## Commands

```sh
pnpm install --frozen-lockfile
pnpm lint            # tsc, no emit
pnpm test            # vitest; one file: pnpm vitest run lib/analytics.test.ts
pnpm build           # secrets check, then the export in out/
php -l public/api/contact.php
```

Run all of them before calling a change finished. `pnpm build` does not check PHP: a syntax error there
breaks the live contact form silently.

## Where a change goes

| Change | File |
| --- | --- |
| Name, address, email, profiles, pictures | `content/site.config.ts`, plus `.env.example`, `deploy.yml` and `docs/customising.md` for a new setting |
| Any wording, project or job | `content/resume.ts` |
| Colours and shared styles | `app/globals.css` (tokens, mapped with `@theme inline`) |
| Page metadata | `lib/seo.ts` and `app/layout.tsx` |
| Glossary terms | `features/play/terms/` |
| Statistics events | `lib/analytics.ts` |

## Rules that are easy to break

- Nothing that needs a server: no API routes, server actions, middleware or runtime image optimisation.
- Components hold no wording and no personal details. Import `copy` and `profile` from `@/content/resume`.
- Write `process.env.NEXT_PUBLIC_…` out in full. Next.js does not replace names built at run time.
- `content/site.config.ts` must stay free of imports; plain Node loads it in `scripts/write-contact-config.mjs`.
- `ContactForm.tsx` and `contact.php` share field names, file types and size limits. Change both.
- A new outside script or image host needs adding to the Content-Security-Policy in `public/.htaccess`.
- Google Analytics and Clarity must not load before consent. Never send typed text to any statistics tool.
- Dependencies are exact versions, pnpm only. The Node version is in both `.nvmrc` and `deploy.yml`.
- Some components are kept unused on purpose. Do not delete them as clean-up.
- The facts in `content/resume.ts` are about a real person. Do not invent or embellish them.

## Secrets and personal data

Follow [SECURITY.md](SECURITY.md). Do not read, print or commit `.env`. Never put a real secret, private
address or visitor message in code, tests, docs, commits or logs. Do not bypass the check with
`--no-verify`; use `check-secrets: allow` only for a real false alarm, with the reason.

A push to `main` deploys the live site. Work on a branch.
