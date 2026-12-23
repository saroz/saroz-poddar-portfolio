import Link from 'next/link';
import { copy } from '@/content/resume';
import { needsConsent } from '@/lib/analytics';
import { CookieSettings } from './CookieBanner';

const text = copy.contact;

const footLink = "rule-link relative hover:text-accent after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']";

// The foot of a page: the copyright line on the left, the terms and privacy links on the right. Each
// link has a larger tap area than its text (the ::after). It closes the contact section on the home
// page (Contact.tsx) and the terms and privacy pages (LegalPage.tsx). It is a file of its own so those
// two pages do not load the contact form's script with it.
export function PageFoot({ className = '' }: { className?: string }) {
  return (
    <div className={`pad flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-[14px] text-muted ${className}`}>
      <p className="m-0">{text.rights(new Date().getFullYear())}</p>
      <ul className="m-0 flex list-none gap-6 p-0">
        <li>
          <Link href="/terms/" className={footLink}>
            {text.terms}
          </Link>
        </li>
        <li>
          <Link href="/privacy/" className={footLink}>
            {text.privacy}
          </Link>
        </li>
        {/* Only when a tool that sets cookies is switched on: opens the cookie banner again. */}
        {needsConsent ? (
          <li>
            <CookieSettings className={footLink} />
          </li>
        ) : null}
      </ul>
    </div>
  );
}
