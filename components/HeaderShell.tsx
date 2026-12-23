'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';

// The <header> element, fixed to the top of the window. It slides away when you scroll down and comes
// back when you scroll up. Three attributes carry the state, and the styling is all in the class names:
//   data-hidden    scrolling down, so the bar is moved off the top edge. <html> gets data-header-hidden
//                  too, which sets --header-h to 0 so sticky section bars move up into the freed space
//   data-scrolled  the page is off the top, so the bar has content under it and blurs it (no background colour)
//   data-float     the bar is past the hero (or on a page without one), so it takes the page's own
//                  colours instead of white-on-red (globals.css)
// The scroll listener is passive, runs at most once per frame and only touches the DOM when a state flips.
export function HeaderShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  // The layout survives client-side navigation, so measure again when the route changes.
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let lastY = window.scrollY;
    let frame = 0;
    let height = 0;
    let floatFrom = 0;

    const measure = () => {
      height = el.offsetHeight;
      const hero = document.getElementById('top');
      floatFrom = hero ? hero.offsetTop + hero.offsetHeight - height : 0;
    };

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const moved = y - lastY;
      // Ignore movements of a few pixels (touch jitter, sub-pixel scroll) so the bar doesn't flicker.
      if (Math.abs(moved) > 6 || y === 0) {
        const hidden = moved > 0 && y > height;
        el.toggleAttribute('data-hidden', hidden);
        document.documentElement.toggleAttribute('data-header-hidden', hidden);
        lastY = y;
      }
      el.toggleAttribute('data-scrolled', y > 8);
      el.toggleAttribute('data-float', y > floatFrom);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Tabbing into the hidden bar brings it back. (A focus-within class cannot do this: the
    // data-hidden rule has the same specificity and comes later in the stylesheet.)
    const onFocusIn = () => {
      el.removeAttribute('data-hidden');
      document.documentElement.removeAttribute('data-header-hidden');
      lastY = window.scrollY;
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    el.addEventListener('focusin', onFocusIn);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('focusin', onFocusIn);
      document.documentElement.removeAttribute('data-header-hidden');
    };
  }, [pathname]);

  return (
    <header
      ref={ref}
      className="site-header fixed inset-x-0 top-0 z-40 transition-[translate] duration-300 ease-snap data-scrolled:backdrop-blur-[0.5rem] data-hidden:-translate-y-full motion-reduce:transition-none"
    >
      {children}
    </header>
  );
}
