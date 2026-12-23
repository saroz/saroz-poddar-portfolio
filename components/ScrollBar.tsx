'use client';

import { useEffect, useRef } from 'react';
import { scrollToY } from '@/lib/scroll';

// The page's scrollbar, drawn by the site: a thin red bar on the right edge of the window that
// widens under the mouse. The browser's own scrollbar is switched off in globals.css. It lies over
// the page instead of taking a strip of it, so full-width sections are exactly as wide as the window.
// Drag the bar, or press anywhere on its track, to move the page. On touch screens it only shows the
// position. The page height is measured when it changes, never while scrolling.

const MIN = 48; // shortest the bar gets, in px

export function ScrollBar() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tr = track.current;
    const th = thumb.current;
    if (!tr || !th) return;

    let vh = 0;
    let max = 0; // how far the page can scroll
    let size = 0; // height of the bar
    let frame = 0;
    let grab = -1; // while dragging: where on the bar it was taken hold of

    const draw = () => {
      frame = 0;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      th.style.transform = `translate3d(0,${(p * (vh - size)).toFixed(1)}px,0)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const measure = () => {
      vh = window.innerHeight;
      const doc = document.documentElement.scrollHeight;
      max = doc - vh;
      tr.hidden = max <= 1;
      size = Math.max(MIN, (vh * vh) / doc);
      th.style.height = `${size.toFixed(0)}px`;
      draw();
    };

    const drag = (e: PointerEvent) => {
      if (grab < 0 || vh <= size) return;
      scrollToY(((e.clientY - grab) / (vh - size)) * max, true);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      // A press on the track, outside the bar, takes hold of the bar by its middle.
      grab = e.target === th ? e.clientY - (window.scrollY / max) * (vh - size) : size / 2;
      tr.setPointerCapture(e.pointerId);
      tr.setAttribute('data-drag', '');
      drag(e);
    };
    const onUp = () => {
      grab = -1;
      tr.removeAttribute('data-drag');
    };

    // The page grows and shrinks (fonts, images, the services section's held scroll, a new route).
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    tr.addEventListener('pointerdown', onDown);
    tr.addEventListener('pointermove', drag);
    tr.addEventListener('pointerup', onUp);
    tr.addEventListener('pointercancel', onUp);
    measure();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      tr.removeEventListener('pointerdown', onDown);
      tr.removeEventListener('pointermove', drag);
      tr.removeEventListener('pointerup', onUp);
      tr.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div
      ref={track}
      aria-hidden="true"
      className="group/bar fixed inset-y-0 right-0 z-[55] w-3.5 touch-none select-none pointer-coarse:pointer-events-none print:hidden"
    >
      <div
        ref={thumb}
        className="absolute top-0 right-0 w-1 bg-accent transition-[width] duration-200 ease-snap will-change-transform group-hover/bar:w-2.5 group-data-drag/bar:w-2.5 pointer-coarse:w-[3px]"
      />
    </div>
  );
}
