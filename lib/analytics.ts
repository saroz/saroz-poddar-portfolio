// Visitor statistics, in two layers.
// Layer 1 is Umami: no cookies, nothing personal, so it runs for every visitor.
// Layer 2 is Google Analytics 4 and Microsoft Clarity: both set cookies, so neither is loaded until the
// visitor accepts in the cookie banner (CookieBanner.tsx). Analytics.tsx loads the scripts.
// Each tool is switched on by its id, read at build time. With no id set, nothing is loaded.

export const ids = {
  umami: process.env.NEXT_PUBLIC_UMAMI_ID ?? '',
  ga: process.env.NEXT_PUBLIC_GA_ID ?? '',
  clarity: process.env.NEXT_PUBLIC_CLARITY_ID ?? '',
};

/** True when a tool that sets cookies is switched on. The banner and "Cookie settings" show only then. */
export const needsConsent = Boolean(ids.ga || ids.clarity);

// ---- The visitor's choice ----

export type Consent = 'yes' | 'no';

const key = 'sp-consent';
// A choice is kept for six months, then the banner asks again.
const keptFor = 183 * 24 * 60 * 60 * 1000;

/** Fired on window when the choice changes, and to open the banner again. */
export const consentChanged = 'sp-consent';
export const consentOpen = 'sp-consent-open';

/** Reads a saved choice. Anything unreadable or older than six months counts as no choice yet. */
export function parseConsent(raw: string | null, now: number): Consent | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as { choice?: unknown; at?: unknown };
    if (saved.choice !== 'yes' && saved.choice !== 'no') return null;
    if (typeof saved.at !== 'number' || saved.at > now || now - saved.at > keptFor) return null;
    return saved.choice;
  } catch {
    return null;
  }
}

export function readConsent(): Consent | null {
  try {
    return parseConsent(localStorage.getItem(key), Date.now());
  } catch {
    // Storage can be blocked. No saved choice means no cookies.
    return null;
  }
}

export function saveConsent(choice: Consent) {
  try {
    localStorage.setItem(key, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    // The choice then lasts for this page only, and the banner asks again on the next one.
  }
  window.dispatchEvent(new CustomEvent<Consent>(consentChanged, { detail: choice }));
}

/** Removes the cookies Google Analytics and Clarity set on this site, after a visitor withdraws consent. */
export function clearCookies() {
  const host = location.hostname;
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-3).join('.')}`];
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (!/^(_ga|_gid|_gat|_clck|_clsk)/.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
}

// ---- Events ----

// The same names in Umami and Google Analytics, so the two reports can be compared.
export type EventName =
  | 'contact_click'
  | 'form_submit'
  | 'cta_click'
  | 'service_view'
  | 'project_view'
  | 'section_reach'
  | 'outbound'
  | 'game_start'
  | 'daily_complete'
  | 'glossary_view'
  | 'not_found'
  | 'web_vitals';

type EventData = Record<string, string | number>;

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

// Events sent before Umami's script has arrived wait here (Analytics.tsx sends them once it has).
const waiting: [EventName, EventData | undefined][] = [];

export function flushEvents() {
  for (const [name, data] of waiting.splice(0)) window.umami?.track(name, data);
}

/** Records an event. Never send anything a visitor typed: only names from the site's own content. */
export function track(name: EventName, data?: EventData) {
  try {
    if (ids.umami) {
      if (window.umami) window.umami.track(name, data);
      else if (waiting.length < 50) waiting.push([name, data]);
    }
    // gtag exists only after the visitor has accepted (Analytics.tsx).
    window.gtag?.('event', name, data);
  } catch {
    // Statistics must never break the page.
  }
}
