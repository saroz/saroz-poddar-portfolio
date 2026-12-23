'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';
import { setLenis } from '@/lib/scroll';

// Smooth scrolling for the mouse wheel (after curtisdesignr.me, which uses the same library): a notch
// of the wheel sets a target and the page eases towards it instead of jumping there. It still drives
// the page's real scroll position, so sticky sections, scroll listeners and the scrollbar keep working.
// Touch scrolling is left to the browser, and with reduced motion it does not run at all.

// Switched off (2026-10-04). It moves scrolling from the browser's own thread to the page's script
// thread, so everything the page does while scrolling (title ink, the career graph, sticky sections)
// now delays the scroll itself. Measured on a production build, a wheel scroll down the whole home
// page cost two to three times the main-thread time with it on, and the page felt heavy. The
// services row keeps its own glide (EASE in ServiceReel.tsx), which costs nothing elsewhere.
// Set ON to true to try it again.
const ON = false;

// How much of the remaining distance is covered each frame (lower = longer, softer glide), and how
// far one wheel notch goes compared with the browser's own step.
const LERP = 0.06;
const WHEEL = 0.8;

export function SmoothScroll() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;

    const start = () => {
      lenis?.destroy();
      lenis = !ON || reduce.matches
        ? null
        : // anchors: links to an id on the page glide there too. allowNestedScroll: boxes with their
          // own scrollbar keep the wheel while the pointer is over them.
          new Lenis({ lerp: LERP, wheelMultiplier: WHEEL, anchors: true, autoRaf: true, allowNestedScroll: true });
      setLenis(lenis);
    };

    start();
    reduce.addEventListener('change', start);
    return () => {
      reduce.removeEventListener('change', start);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
