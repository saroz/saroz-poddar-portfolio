'use client';

import { useEffect, useRef } from 'react';

const distance = 100; // px the square keeps from the pointer
const size = 20;
const minDown = 0.45; // sine of the shallowest angle below the pointer (about 27 degrees)

// A small red square that follows the mouse on a 100px leash, always below it, everywhere except the hero
// (the hero has the smoke trail from FluidCursor instead). Mouse-only. The loop stops once
// the square has settled, so an idle page costs nothing.
export function SquareCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const square = ref.current;
    if (!square || !matchMedia('(pointer: fine)').matches) return;
    const ease = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.09; // low = a slow, floaty catch-up

    const pointer = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let placed = false;
    let frame = 0;

    const loop = () => {
      // Aim for the point 100px from the pointer, on the line towards where the square is now,
      // but never above the pointer: the direction is kept at least minDown below horizontal.
      const dx = pos.x - pointer.x;
      const dy = pos.y - pointer.y;
      const length = Math.hypot(dx, dy) || 1;
      const ny = Math.max(dy / length, minDown);
      const nx = Math.sign(dx) * Math.min(Math.abs(dx / length), Math.sqrt(1 - ny * ny));
      const scale = distance / (Math.hypot(nx, ny) || 1);
      const tx = pointer.x + nx * scale;
      const ty = pointer.y + ny * scale;
      pos.x += (tx - pos.x) * ease;
      pos.y += (ty - pos.y) * ease;
      square.style.transform = `translate3d(${pos.x - size / 2}px, ${pos.y - size / 2}px, 0)`;
      const settled = Math.abs(tx - pos.x) < 0.1 && Math.abs(ty - pos.y) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!placed) {
        placed = true;
        pos.x = pointer.x;
        pos.y = pointer.y + distance;
      }
      // The header sits over the hero on pages that have one, so it counts as hero there.
      const el = event.target as Element | null;
      const overHero = !!el?.closest?.('#top') || (!!el?.closest?.('.site-header:not([data-float])') && !!document.getElementById('top'));
      square.dataset.active = String(!overHero);
      if (!frame) frame = requestAnimationFrame(loop);
    };

    const onLeave = () => {
      square.dataset.active = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  // --cursor (globals.css) is #ff121e on the red site: the smoke trail's colour (FluidCursor's onRed)
  // as the display shader draws it. Each colour variant has its own.
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-active="false"
      className="pointer-events-none fixed top-0 left-0 z-[45] size-5 rounded-sm bg-(--cursor) opacity-0 transition-opacity duration-200 data-[active=true]:opacity-100"
    />
  );
}
