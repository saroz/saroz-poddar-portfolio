'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { copy } from '@/content/resume';
import { Button } from './Button';
import { clearCookies, consentOpen, needsConsent, readConsent, saveConsent, type Consent } from '@/lib/analytics';

const text = copy.consent;

// The cookie banner: a small panel over the dock, in the dock's own colours. It asks once, and again
// after six months (lib/analytics.ts). "Accept" is the site's own button (Button.tsx, so it pinches under
// the pointer), full width, in red because the dark fill would vanish on the dark panel; "Decline" is a
// line of muted, underlined text under it. It is not a dialog: the page stays usable behind it, and nothing that sets a
// cookie loads until "Accept". It appears only after the page has loaded in the browser, so it is never
// part of the first paint, and not at all when no tool that sets cookies is switched on.

const decline =
  'cursor-pointer justify-self-center rounded-sm px-2 py-1 text-[14px] text-dock-text/60 underline underline-offset-4 transition-colors duration-150 hover:text-dock-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  // True when the visitor opened the banner from "Cookie settings": focus then moves to it.
  const asked = useRef(false);

  useEffect(() => {
    if (!needsConsent) return;
    if (readConsent() === null) setOpen(true);
    const reopen = () => {
      asked.current = true;
      setOpen(true);
    };
    window.addEventListener(consentOpen, reopen);
    return () => window.removeEventListener(consentOpen, reopen);
  }, []);

  useEffect(() => {
    if (open && asked.current) panel.current?.focus();
  }, [open]);

  if (!open) return null;

  const choose = (choice: Consent) => {
    const before = readConsent();
    saveConsent(choice);
    setOpen(false);
    asked.current = false;
    // Taking consent back: the cookies go, and a reload leaves the page without the scripts that set them.
    if (before === 'yes' && choice === 'no') {
      clearCookies();
      location.reload();
    }
  };

  return (
    <div
      ref={panel}
      role="region"
      aria-label={text.name}
      tabIndex={-1}
      className="fixed bottom-[calc(max(12px,env(safe-area-inset-bottom))+72px)] left-1/2 z-50 grid w-[min(30rem,calc(100vw-24px))] -translate-x-1/2 gap-4 rounded-lg border border-dock-edge bg-dock p-5 text-dock-text shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <p className="m-0 text-[15px] leading-[1.5]">
        {text.body}{' '}
        <Link href="/privacy/" className="underline underline-offset-4 hover:text-white">
          {text.link}
        </Link>
      </p>
      <div className="grid gap-2">
        <Button variant="red" onClick={() => choose('yes')} className="w-full">
          {text.accept}
        </Button>
        <button type="button" onClick={() => choose('no')} className={decline}>
          {text.decline}
        </button>
      </div>
    </div>
  );
}

/** The "Cookie settings" link at the foot of a page: opens the banner again so the choice can be changed. */
export function CookieSettings({ className }: { className?: string }) {
  if (!needsConsent) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(consentOpen))} className={`cursor-pointer ${className ?? ''}`}>
      {text.settings}
    </button>
  );
}
