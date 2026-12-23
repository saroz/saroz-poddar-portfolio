'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { copy, profile } from '@/content/resume';
import { scrollToY } from '@/lib/scroll';
import { Icon } from './Icon';

// Floating dock pinned to the bottom centre of the window (after marcuslorenzet.com's menu).
// A pill slides behind the link you hover, and rests on the section you're reading when you don't.

const { links } = copy.dock;

export function DockNav() {
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const pathname = usePathname();

  // Scroll spy: the linked section crossing a line 35% down the window. An IntersectionObserver whose
  // root is shrunk to that line reports crossings off the main thread, so scrolling does no measuring.
  useEffect(() => {
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;

    const onLine = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onLine.add(e.target.id);
          else onLine.delete(e.target.id);
        }
        setActive(links.find((l) => onLine.has(l.id))?.id ?? null);
      },
      { rootMargin: '-35% 0px -65% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      io.disconnect();
      setActive(null);
    };
    // Re-observe after client-side navigation: the dock stays mounted but the page's sections change.
  }, [pathname]);

  const target = hover ?? active;
  const measure = useCallback(() => {
    const el = target ? refs.current[target] : null;
    setPill(el && el.offsetWidth ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  }, [target]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  // Plain icon buttons at each end of the dock: a house that scrolls back to the top, and email.
  const iconButton =
    'grid size-11 place-items-center rounded-sm text-dock-text/70 transition-colors hover:bg-red-hi hover:text-on-red focus-visible:text-on-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
  // Full-height rule between the groups: the dock has no padding of its own, each group carries it.
  const rule = <span aria-hidden="true" className="w-px self-stretch bg-dock-edge" />;

  return (
    <nav
      aria-label={copy.dock.name}
      className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 animate-dock-in items-stretch rounded-lg border border-dock-edge bg-dock shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)]"
    >
      {/* Hidden below 400px, where the dock would be wider than the window; the header logo also links home. */}
      <div className="flex items-stretch max-[399px]:hidden">
        <div className="p-[7px] max-[560px]:px-0.5">
          <button type="button" onClick={() => scrollToY(0)} aria-label={copy.dock.top} title={copy.dock.top} className={iconButton}>
            <Icon name="home" size={18} />
          </button>
        </div>
        {rule}
      </div>
      <ul className="relative m-[7px] flex items-center max-[560px]:mx-1" onMouseLeave={() => setHover(null)}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-full rounded-sm bg-red-hi transition-[transform,width,opacity] duration-350 ease-snap"
          style={pill ? { transform: `translateX(${pill.x}px)`, width: pill.w, opacity: 1 } : { opacity: 0 }}
        />
        {links.map((l) => (
          <li key={l.id} className={l.wide ? 'max-[560px]:hidden' : undefined}>
            <Link
              ref={(el) => {
                refs.current[l.id] = el;
              }}
              href={`/#${l.id}`}
              aria-current={active === l.id ? 'location' : undefined}
              onMouseEnter={() => setHover(l.id)}
              onFocus={() => setHover(l.id)}
              onBlur={() => setHover(null)}
              className="relative flex h-11 items-center rounded-full px-4 text-[12px] font-semibold tracking-[0.06em] text-dock-text/70 uppercase transition-colors hover:text-on-red focus-visible:text-on-red aria-[current]:text-on-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[560px]:px-2 max-[359px]:px-1.5"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      {profile.email ? (
        <>
          {rule}
          <div className="p-[7px] max-[560px]:px-0.5">
            <a href={`mailto:${profile.email}`} aria-label={copy.dock.email} title={copy.dock.email} className={iconButton}>
              <Icon name="mail" size={18} />
            </a>
          </div>
        </>
      ) : null}
    </nav>
  );
}
