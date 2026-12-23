# Make this site yours

## 1. Name, domain, email and profiles

Set these in `.env` (copy `.env.example`), or edit the `defaults` in `content/site.config.ts`. For a
permanent copy, edit the file: the defaults are compiled into the site's scripts even when `.env`
overrides them. Restart `pnpm dev` after changing `.env`.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical links, sitemap, `robots.txt`, social cards, the contact email |
| `NEXT_PUBLIC_SITE_NAME` | Page titles, metadata, copyright line, legal pages |
| `NEXT_PUBLIC_SITE_SHORT_NAME` | The word beside the logo, and the header of the contact email |
| `NEXT_PUBLIC_SITE_ALTERNATE_NAME` | Another spelling of your name, for search engines. Can be `none` |
| `NEXT_PUBLIC_SITE_EMAIL` | The address shown on the site. Can be `none` |
| `NEXT_PUBLIC_SITE_ROLE` | The line above the main heading, and structured data |
| `NEXT_PUBLIC_SITE_EMPLOYER` | Structured data. Can be `none` |
| `NEXT_PUBLIC_SITE_CITY`, `_COUNTRY`, `_COUNTRY_CODE` | Location in the header, contact section and structured data |
| `NEXT_PUBLIC_SITE_TIME_ZONE` | The clock in the header, and the date in the contact email |
| `NEXT_PUBLIC_SITE_GITHUB`, `_LINKEDIN`, `_DRIBBBLE` | Profile links. Each can be `none` |
| `NEXT_PUBLIC_SITE_GOOGLE_VERIFICATION` | Google Search Console. Can be `none` |
| `NEXT_PUBLIC_SITE_PORTRAIT`, `_HEADSHOT` | Your pictures, as below |

All of these are public. Publish a forwarding alias rather than your real inbox. Where the contact form
delivers is a separate, private setting (`CONTACT_TO`).

## 2. Pictures

| Picture | Size | How to change it |
| --- | --- | --- |
| Hero portrait | 711 × 1100, transparent background | Replace `assets/portrait.webp`, or put a file in `public/images/` and set `NEXT_PUBLIC_SITE_PORTRAIT=/images/me.webp` |
| Logo in the header | 128 × 128 | Replace `assets/headshot.webp`, or set `NEXT_PUBLIC_SITE_HEADSHOT` the same way |
| Browser icons | as the current files | Replace `app/icon.png` and `app/apple-icon.png` |
| Social cards | 1200 × 630 | Replace `app/opengraph-image.png` and `app/twitter-image.png`. The name is part of the picture |

The icons and cards are found by their file name, so they cannot be set in `.env`. Remove location and
camera data from photos before you commit them.

## 3. Text

Everything is in `content/resume.ts`:

- `experience`, `otherRoles`, `credentials`, `stack`: your history and skills
- `projects`: each entry gets a card, a place in the career graph and a page at `/work/<slug>/`. A project
  with an empty `story` stays out of search results
- `routes`: the service cards
- `copy`: headings, buttons, labels and messages. `copy.about`, `copy.hero`, `copy.contact.panel` and
  `copy.meta` are about the original owner
- `copy.legal`: the terms and privacy pages. **Rewrite them** for your own host, tools and country; they
  describe this site and are not legal advice

The drawing of Kathmandu in the contact section is `components/NepalSkyline.tsx`. The colours are the
variables at the top of `app/globals.css`; the contact email repeats them in `public/api/email.php`.

## 4. Check

```sh
pnpm lint && pnpm test && pnpm build
```

The build warns if the address is new but a name, email or profile is still the original owner's. Then
search `content/` for anything left over.
