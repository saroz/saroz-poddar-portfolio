// Who the site belongs to: the one file to change when you make this site your own.
//
// Each value can be changed in two ways:
//   1. edit the default below, or
//   2. set the variable beside it in .env (on GitHub: a variable on the "Prod" environment).
// A variable that is missing or empty uses the default. docs/customising.md has the full list.
//
// Everything here is public: it ends up in the pages. Passwords and private addresses belong in the
// variables without the NEXT_PUBLIC_ prefix (see .env.example), never in this file.
//
// Next.js replaces each `process.env.NEXT_PUBLIC_…` with its value only when the name is written out in
// full, so do not shorten these lines with a loop. Keep this file free of imports: Node also loads it
// directly, in next.config.ts and scripts/write-contact-config.mjs.

const pick = (value: string | undefined, fallback: string) => value?.trim() || fallback;
/** For a value that can be left out of the site altogether: "none" switches it off. */
const optional = (value: string | undefined, fallback: string | null) => {
  const chosen = value?.trim() || fallback;
  return chosen === 'none' ? null : chosen;
};

export const defaults = {
  url: 'https://sarozpoddar.com.np',
  name: 'Saroz Poddar',
  shortName: 'Saroz',
  alternateName: 'Saroj Poddar',
  // A forwarding alias, so the real inbox is not published.
  email: 'simplelogin-newsletter.liqueur700@simplelogin.com',
  role: 'Full-stack Architect & Front-end Manager',
  employer: 'Devfinity',
  city: 'Kathmandu',
  country: 'Nepal',
  countryCode: 'NP',
  timeZone: 'Asia/Kathmandu',
  github: 'https://github.com/saroz',
  linkedin: 'https://www.linkedin.com/in/saroz',
  dribbble: 'https://dribbble.com/the_saroz',
  googleVerification: 'UajRrcHGRA73-vFvxLJUkSvHw0vPFtHcPdsc2ssDrM0',
};

export const site = {
  /** Public address with any base path and no slash at the end: canonical URLs, sitemap, social cards. */
  url: pick(process.env.NEXT_PUBLIC_SITE_URL, defaults.url).replace(/\/+$/, ''),
  name: pick(process.env.NEXT_PUBLIC_SITE_NAME, defaults.name),
  /** Shown beside the logo and in running text. */
  shortName: pick(process.env.NEXT_PUBLIC_SITE_SHORT_NAME, defaults.shortName),
  /** Another spelling people search for (structured data and keywords). */
  alternateName: optional(process.env.NEXT_PUBLIC_SITE_ALTERNATE_NAME, defaults.alternateName),
  /** The address printed on the site. Where the contact form delivers is a secret: CONTACT_TO. */
  email: optional(process.env.NEXT_PUBLIC_SITE_EMAIL, defaults.email),
  role: pick(process.env.NEXT_PUBLIC_SITE_ROLE, defaults.role),
  employer: optional(process.env.NEXT_PUBLIC_SITE_EMPLOYER, defaults.employer),
  city: pick(process.env.NEXT_PUBLIC_SITE_CITY, defaults.city),
  country: pick(process.env.NEXT_PUBLIC_SITE_COUNTRY, defaults.country),
  /** Two-letter ISO code of the country. */
  countryCode: pick(process.env.NEXT_PUBLIC_SITE_COUNTRY_CODE, defaults.countryCode),
  /** IANA name, used by the header clock and the date in the enquiry email. */
  timeZone: pick(process.env.NEXT_PUBLIC_SITE_TIME_ZONE, defaults.timeZone),
  github: optional(process.env.NEXT_PUBLIC_SITE_GITHUB, defaults.github),
  linkedin: optional(process.env.NEXT_PUBLIC_SITE_LINKEDIN, defaults.linkedin),
  dribbble: optional(process.env.NEXT_PUBLIC_SITE_DRIBBBLE, defaults.dribbble),
  /** Google Search Console's verification code. */
  googleVerification: optional(process.env.NEXT_PUBLIC_SITE_GOOGLE_VERIFICATION, defaults.googleVerification),
  /**
   * Pictures, as a path inside public/ ("/images/me.webp"). Null uses assets/portrait.webp and
   * assets/headshot.webp. The browser icons and social cards are the image files in app/.
   */
  portrait: optional(process.env.NEXT_PUBLIC_SITE_PORTRAIT, null),
  headshot: optional(process.env.NEXT_PUBLIC_SITE_HEADSHOT, null),
};

/**
 * The settings that still name the original owner although the site has a new address. Their contact
 * address on your site would send your visitors to them, so the build prints a warning (next.config.ts).
 */
export function leftovers(values: typeof site = site): string[] {
  if (values.url === defaults.url) return [];
  const personal = ['name', 'shortName', 'alternateName', 'email', 'github', 'linkedin', 'dribbble', 'googleVerification'] as const;
  return personal.filter((key) => values[key] === defaults[key]);
}
