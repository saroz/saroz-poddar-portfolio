'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Scroll-scrubbed "ink" for [data-scroll-ink] text (after marcuslorenzet.com): each character starts dim
// and reaches full colour one by one as the text moves up the window, and dims again when you scroll
// back up. Each character span carries its index (--i); this writes a single progress value (--p, in
// characters) per visible element, and the span's opacity is computed from both in CSS.
// Only elements near the viewport are updated (IntersectionObserver), reads are batched before writes,
// and there is at most one update per frame. Without JS or with reduced motion the text stays at full
// colour (the markup ships --p at a large value).

// Width of the fading edge, in characters: about 15% of the text, never under 6 (like the reference,
// whose ~90-letter statement fades over ~14 letters). Written per element as --s.
const softFor = (n: number) => Math.max(6, Math.round(n * 0.15));

export function ScrollInk() {
  // The layout (and this component) survives client-side navigation, so re-scan when the route changes.
  const pathname = usePathname();

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-scroll-ink]')];
    if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const near = new Set<HTMLElement>();
    const last = new Map<HTMLElement, string>();
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!near.size) return;
      const vh = window.innerHeight;
      // Reveal runs while the text's top travels from 95% down the window to 20%, so it plays out
      // over most of a screen of scrolling instead of flashing past.
      const start = vh * 0.95;
      const end = vh * 0.2;
      // How far the page can still scroll. Text near the foot of the page can't rise to the 20% line,
      // so its reveal ends where it stops instead: fully inked once the page is scrolled to the bottom.
      const left = document.documentElement.scrollHeight - vh - window.scrollY;
      const reads = [...near].map((el) => [el, el.getBoundingClientRect().top] as const);
      for (const [el, top] of reads) {
        const stop = Math.min(Math.max(end, top - left), start - 1);
        const t = Math.min(1, Math.max(0, (start - top) / (start - stop)));
        const n = Number(el.dataset.scrollInk) || 0;
        const p = (t * (n + softFor(n))).toFixed(1);
        // Skip unchanged values: a fully faded or fully inked title near the viewport would otherwise
        // restyle all of its character spans on every scroll frame for nothing.
        if (last.get(el) === p) continue;
        last.set(el, p);
        el.style.setProperty('--p', p);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) near.add(e.target as HTMLElement);
          else near.delete(e.target as HTMLElement);
        }
        schedule();
      },
      { rootMargin: '15% 0px' },
    );
    for (const el of els) {
      el.style.setProperty('--s', String(softFor(Number(el.dataset.scrollInk) || 0)));
      el.style.setProperty('--p', '0');
      last.set(el, '0.0');
      io.observe(el);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      for (const el of els) {
        el.style.removeProperty('--p');
        el.style.removeProperty('--s');
      }
    };
  }, [pathname]);

  return null;
}
