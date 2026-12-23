import Image from 'next/image';
import Link from 'next/link';
import headshot from '@/assets/headshot.webp';
import { copy, profile } from '@/content/resume';
import { site } from '@/content/site.config';
import { imagePath } from '@/lib/seo';
import { HeaderClock } from './HeaderClock';
import { HeaderShell } from './HeaderShell';
import { ColorSwitch } from './ColorSwitch';
import { Icon } from './Icon';
import { ThemeToggle } from './ThemeToggle';

// The top bar carries identity and my local time on the left, my profiles, the colour switch and the theme switch on the right;
// navigation lives in the bottom dock (DockNav). The site has no footer, so the profile links live here.
// It's fixed to the top of the window, hides on scroll down and returns on scroll up (HeaderShell.tsx).
export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="frame-inner pad flex h-20 items-center justify-between gap-3 sm:gap-6">
        <div className="flex items-center gap-3 max-[359px]:gap-2 sm:gap-6">
          <Link href="/" aria-label={copy.header.home} className="group flex shrink-0 items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
            {/* 128px crop of the hero portrait (5.9 KB), so the logo never loads the full portrait */}
            <Image
              src={site.headshot ? imagePath(site.headshot) : headshot}
              alt=""
              width={40}
              height={40}
              priority
              className="size-10 rounded-full bg-red-hi object-cover transition-transform duration-300 ease-snap group-hover:scale-105"
            />
            {/* Hidden on phones, where it would run into the clock and the icons; the link keeps its aria-label. */}
            <span className="font-display text-ink/80 text-sm uppercase font-semibold tracking-[2px] max-sm:hidden">{profile.shortName}</span>
          </Link>
          <HeaderClock location={profile.location} timeZone={profile.timeZone} />
        </div>
        <div className="flex items-center sm:gap-1">
          <ul className="flex items-center sm:gap-1">
            {copy.header.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.header.newTab(s.label)}
                  title={s.label}
                  className="grid size-9 place-items-center rounded-full text-ink transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink max-[359px]:size-8 sm:size-10"
                >
                  <Icon name={s.icon} size={18} />
                </a>
              </li>
            ))}
          </ul>
          <ColorSwitch />
          <ThemeToggle />
        </div>
      </div>
    </HeaderShell>
  );
}
