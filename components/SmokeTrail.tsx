'use client';

import { useEffect, useState, type ComponentType } from 'react';

// Loads the hero's smoke trail (FluidCursor, a WebGL fluid simulation) only where it can run:
// on a page that has the hero, with a mouse, and with motion allowed. Phones, the other pages and
// reduced-motion visitors never download its code.
export function SmokeTrail() {
  const [Trail, setTrail] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    const load = () => {
      if (!document.getElementById('top')) return;
      window.removeEventListener('pointermove', load);
      import('./FluidCursor').then((m) => {
        if (!cancelled) setTrail(() => m.FluidCursor);
      });
    };
    // The first mouse move, not page load: the trail has nothing to draw before the mouse moves.
    // The layout survives client-side navigation, so the listener stays until a page with the hero is open.
    window.addEventListener('pointermove', load, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', load);
    };
  }, []);

  return Trail ? <Trail /> : null;
}
