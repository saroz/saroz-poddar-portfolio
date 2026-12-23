'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Marks [data-reveal] elements with data-in once they scroll into view, so CSS can play their entrance,
// and with data-live for as long as they are in view, so looping animations stop when nobody can see them.
// The html.reveal-ready class gates the hidden start state: without JS nothing is ever hidden.
export function Reveal() {
  // Re-scan after client-side navigation (the layout, and this component, stay mounted).
  const pathname = usePathname();

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('reveal-ready');

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          e.target.toggleAttribute('data-live', e.isIntersecting);
          if (e.isIntersecting) e.target.setAttribute('data-in', '');
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
