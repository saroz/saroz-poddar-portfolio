import type Lenis from 'lenis';

// The smooth scroller (SmoothScroll.tsx), when one is running. Anything that scrolls the page from
// script goes through scrollToY, so the scroller knows where the page is: a plain window.scrollTo
// in the middle of one of its glides would be overwritten on the next frame.
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Scroll the page to `top` px: a glide, or a jump when `immediate` is set. */
export function scrollToY(top: number, immediate = false) {
  if (lenis) lenis.scrollTo(top, { immediate, force: true });
  else window.scrollTo({ top, behavior: immediate ? 'instant' : 'smooth' });
}
