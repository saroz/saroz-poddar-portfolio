# Portfolio

A personal portfolio site built with **Next.js (App Router), React 19, TypeScript and Tailwind CSS v4**.
It exports to static files that any web host can serve. Live at [sarozpoddar.com.np](https://sarozpoddar.com.np).

- Home page with services, projects, an interactive career graph and a contact form
- A page for each project, generated from one content file
- Dev Scramble, a word game for learning tech terms, with a glossary per topic (`/play/`)
- Light and dark themes, three accent colours, reduced-motion support
- Optional statistics: Umami without cookies, Google Analytics and Clarity only after consent
- A contact form on one small PHP file, with spam limits and attachment checks

## Run it

You need Node 24 or newer and [pnpm](https://pnpm.io/installation) 11.

```sh
pnpm install     # also switches on the pre-commit secrets check
pnpm dev         # http://localhost:3000
```

No settings are needed to start.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm lint` | Type check |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm build` | Secrets check, then the static site in `out/` |
| `pnpm start` | Serves `out/` (without PHP, so the contact form cannot send) |
| `pnpm check:secrets` | Looks for passwords, keys and private addresses |
| `pnpm contact:config` | Adds the contact form's settings to `out/` after a build |

## Make it yours

Copy `.env.example` to `.env` and set your name, address, email, profiles and pictures there, or edit the
defaults in `content/site.config.ts`. The text of the site is in `content/resume.ts`.
**[docs/customising.md](docs/customising.md)** lists every place to change, including the images and
legal pages. If you change the address but leave the original owner's details, the build warns you.

## Where things are

| Path | What it holds |
| --- | --- |
| `content/site.config.ts` | Who the site belongs to. Each value can be set in `.env` |
| `content/resume.ts` | All text: work history, projects, services, labels, legal pages |
| `app/` | Pages, metadata, icons and social cards |
| `components/` | Sections and controls. A few are kept although no page uses them now |
| `features/play/` | Dev Scramble: the engine with its tests, the terms and the interface |
| `lib/` | Metadata helpers, statistics and scroll helpers |
| `public/.htaccess` | HTTPS redirect, security headers and caching for Apache or LiteSpeed |
| `public/api/`, `php/` | The contact form's PHP and its pinned mail library |
| `scripts/` | Secrets check, git hook set-up, contact form settings |

## Documentation

- [Customising](docs/customising.md): change the name, domain, email, images and text
- [Contact form](docs/contact-form.md): settings, spam protection and local testing
- [Deployment](docs/deployment.md): Hostinger through GitHub Actions, or any other host
- [Contributing](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md)
- [Security](SECURITY.md): reporting a problem, and the policy on secrets and personal data
- [Email setup](docs/email-setup.md): mailbox, secrets and troubleshooting

## Licence

The code is under the [MIT licence](LICENSE). The pictures, biography and other personal content are not;
see [CONTENT-LICENSE.md](CONTENT-LICENSE.md).
