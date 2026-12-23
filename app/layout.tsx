import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Karla } from 'next/font/google';
import { Analytics } from '@/components/Analytics';
import { CookieBanner } from '@/components/CookieBanner';
import { DockNav } from '@/components/DockNav';
import { PinchBorders } from '@/components/PinchBorders';
import { Reveal } from '@/components/Reveal';
import { ScrollBar } from '@/components/ScrollBar';
import { ScrollInk } from '@/components/ScrollInk';
import { SiteHeader } from '@/components/SiteHeader';
import { SquareCursor } from '@/components/SquareCursor';
import { SmokeTrail } from '@/components/SmokeTrail';
import { SmoothScroll } from '@/components/SmoothScroll';
import { copy, profile, routes } from '@/content/resume';
import { site } from '@/content/site.config';
import { jsonLd } from '@/lib/seo';
import './globals.css';

// Karla is the site's only typeface: headings, running text and the small labels. It is a
// variable font, so one file covers every weight.
const text = Karla({ subsets: ['latin'], variable: '--font-karla', display: 'swap' });

const { title, description } = copy.meta;

// Icons, the Open Graph image and the Twitter image come from the file conventions in app/
// (icon.png, apple-icon.png, opengraph-image.png, twitter-image.png), generated from the portrait.
export const metadata: Metadata = {
  verification: site.googleVerification ? { google: site.googleVerification } : undefined,
  metadataBase: new URL(`${profile.url}/`),
  title: { default: title, template: copy.meta.titleTemplate },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: profile.url }],
  creator: profile.name,
  keywords: copy.meta.keywords,
  openGraph: {
    type: 'profile',
    firstName: copy.meta.firstName,
    lastName: copy.meta.lastName,
    siteName: profile.name,
    title,
    description,
    url: '/',
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true },
};

// Structured data so search engines can show a person card (who, what role, where, profiles), know the
// site's name, and read the work as a service. The three entities point at each other by @id. The
// description is the page description, so the card, the snippet and the schema say the same thing.
const personJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${profile.url}/#person`,
      name: profile.name,
      alternateName: site.alternateName ?? undefined,
      jobTitle: profile.role,
      url: `${profile.url}/`,
      image: `${profile.url}/opengraph-image.png`,
      description,
      worksFor: site.employer ? { '@type': 'Organization', name: site.employer } : undefined,
      address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.countryCode },
      knowsAbout: copy.meta.knowsAbout,
      sameAs: [profile.github, profile.linkedin, profile.dribbble].filter(Boolean),
    },
    {
      '@type': 'WebSite',
      '@id': `${profile.url}/#website`,
      url: `${profile.url}/`,
      name: profile.name,
      inLanguage: 'en',
      publisher: { '@id': `${profile.url}/#person` },
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${profile.url}/#service`,
      name: `${profile.name}, web consultant`,
      url: `${profile.url}/`,
      image: `${profile.url}/opengraph-image.png`,
      description,
      founder: { '@id': `${profile.url}/#person` },
      address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.countryCode },
      areaServed: 'Worldwide',
      serviceType: routes.map((r) => r.title),
    },
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // The dark theme is the default whatever the system setting, so this is its page colour.
  themeColor: '#0d171a',
};

// Runs before paint so a saved theme, or a saved colour variant (ColorSwitch.tsx), never flashes the wrong colours.
const themeScript = `try{var d=document.documentElement,t=localStorage.getItem('sp-theme'),c=localStorage.getItem('sp-color');if(t==='light'||t==='dark')d.setAttribute('data-theme',t);if(c==='blue'||c==='green')d.setAttribute('data-color',c)}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={text.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }} />
        {/* The site draws its own scrollbar with script (ScrollBar.tsx); without script the browser's comes back, thin and red. */}
        <noscript>
          <style>{'html{scrollbar-width:thin;scrollbar-color:var(--accent) transparent}'}</style>
        </noscript>
      </head>
      {/* No bottom padding on the body: the frame's side lines run to the bottom of the window. */}
      <body>
        <a
          href="#main"
          className="sr-only rounded-full bg-ink px-4 py-2 text-[14px] text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]"
        >
          {copy.meta.skipLink}
        </a>
        <div className="frame">
          <SiteHeader />
          {/* fixed to the bottom of the window, but early in the source so keyboard users reach it first */}
          <DockNav />
          {/* No footer (SiteFooter.tsx is kept, unused): the profile links are in the header, and the
              bottom padding keeps the end of a page clear of the dock. The home page has none: its
              contact section runs to the bottom of the window and clears the dock itself (Contact.tsx).
              The top padding is the height of the fixed header (h-20); the hero pulls itself back up under it. */}
          <main id="main" className="pt-20">{children}</main>
        </div>
        <CookieBanner />
        <Analytics />
        <SmoothScroll />
        <ScrollBar />
        <PinchBorders />
        <Reveal />
        <ScrollInk />
        <SmokeTrail />
        <SquareCursor />
      </body>
    </html>
  );
}
