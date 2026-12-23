'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { profile } from '@/content/resume';
import { consentChanged, flushEvents, ids, readConsent, track, type Consent } from '@/lib/analytics';

// Loads the statistics scripts and records the events (lib/analytics.ts has the names and the rules).
// Umami loads for everyone: it sets no cookie. Google Analytics and Clarity load only after the visitor
// accepts in the cookie banner, and only once the browser is idle. Renders nothing.

const site = new URL(profile.url).hostname;

function addScript(src: string, attributes: Record<string, string> = {}) {
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
  document.head.append(script);
  return script;
}

// Umami counts only on the live domain (data-domains), so local and preview builds add nothing.
function loadUmami() {
  const script = addScript('https://cloud.umami.is/script.js', { 'data-website-id': ids.umami, 'data-domains': `${site},www.${site}` });
  script.addEventListener('load', flushEvents);
}

// Consent Mode v2: analytics cookies are allowed, everything to do with advertising stays denied.
function loadGoogle() {
  window.dataLayer = window.dataLayer ?? [];
  // gtag reads the `arguments` object itself, so this cannot be an arrow function or use rest parameters.
  window.gtag = function gtag() {
    window.dataLayer?.push(arguments);
  };
  window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  window.gtag('js', new Date());
  window.gtag('config', ids.ga);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${ids.ga}`);
}

function loadClarity() {
  const queue = function clarity() {
    (queue.q = queue.q ?? []).push(arguments);
  } as ((...args: unknown[]) => void) & { q?: unknown[] };
  window.clarity = window.clarity ?? queue;
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  addScript(`https://www.clarity.ms/tag/${ids.clarity}`);
}

let cookieToolsLoaded = false;

function loadCookieTools() {
  if (cookieToolsLoaded) return;
  cookieToolsLoaded = true;
  const load = () => {
    if (ids.ga) loadGoogle();
    if (ids.clarity) loadClarity();
  };
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 1500);
}

// Events are recorded only when a tool that takes them is switched on (Clarity records on its own).
const counting = Boolean(ids.umami || ids.ga);

// Where a link to another website goes, as a short name: "linkedin" for www.linkedin.com.
const siteName = (host: string) => host.replace(/^www\./, '').split('.')[0];

export function Analytics() {
  const pathname = usePathname();

  // The scripts, once per visit.
  useEffect(() => {
    if (ids.umami) loadUmami();
    if (readConsent() === 'yes') loadCookieTools();
    const onConsent = (event: Event) => {
      if ((event as CustomEvent<Consent>).detail === 'yes') loadCookieTools();
    };
    window.addEventListener(consentChanged, onConsent);
    return () => window.removeEventListener(consentChanged, onConsent);
  }, []);

  // Clicks on links, read from the link itself so no component needs a handler: an email link is a
  // contact, a link to another website is outbound, and a link to the contact section is a call to action.
  useEffect(() => {
    if (!counting) return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link) return;
      const place = link.closest('section[id]')?.id ?? (link.closest('nav') ? 'dock' : link.closest('header') ? 'header' : 'page');
      if (link.protocol === 'mailto:') track('contact_click', { method: 'email', location: place });
      else if (link.protocol.startsWith('http') && link.hostname !== location.hostname) track('outbound', { to: siteName(link.hostname), location: place });
      else if (link.hash === '#contact' || link.hash === '#work') track('cta_click', { to: link.hash.slice(1), location: place });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Per page: which project or glossary was opened, and how far down the page the visitor read.
  useEffect(() => {
    if (!counting) return;
    const [first, second, third] = pathname.split('/').filter(Boolean);
    if (first === 'work' && second) track('project_view', { project: second });
    if (first === 'play' && second === 'learn' && third) track('glossary_view', { track: third });
    // The 404 page marks itself (app/not-found.tsx); the path is the broken link to fix.
    if (document.querySelector('[data-not-found]')) track('not_found', { path: pathname });

    const sections = document.querySelectorAll<HTMLElement>('main section[id]');
    if (!sections.length) return;
    // A section counts as reached when its top passes the middle of the window, once per page view.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          track('section_reach', { section: entry.target.id });
        }
      },
      { rootMargin: '0px 0px -50% 0px' },
    );
    sections.forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, [pathname]);

  // Real loading speed from real devices: one event per measure, sent when the browser has the final value.
  useEffect(() => {
    if (!counting) return;
    void import('web-vitals').then(({ onCLS, onINP, onLCP }) => {
      const report = (metric: { name: string; value: number; rating: string }) =>
        track('web_vitals', { name: metric.name, value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value), rating: metric.rating });
      onLCP(report);
      onINP(report);
      onCLS(report);
    });
  }, []);

  return null;
}
