'use client';

import { useEffect, useRef } from 'react';
import { pinchMotion, pinchPoint, roundedRectPoints } from '@/lib/pinch';

// Global pinch for bordered elements: while the pointer is over one, its CSS border is hidden
// (data-pinching) and redrawn as an SVG path on a fixed overlay, bent toward the pointer.
// Filled elements (a solid background, e.g. the dark buttons) also get the same bent outline as a
// clip-path on the element itself, so the fill dents too; a border alone is invisible on them.
// Opt in with data-pinch on any element that has a full border; .btn, .chip and .tag are included by default.
// Opt out with data-pinch="off". Reduced motion skips it; the loop sleeps when nothing is pinching.
// SVG rather than canvas: a full-viewport canvas would hold a screen-sized bitmap even when idle.

const selector = '[data-pinch], .btn, .chip, .tag';
const svgNS = 'http://www.w3.org/2000/svg';

const config = {
  strength: 0.38,
  reachScale: 0.7, // reach = shorter side × this, clamped below
  minReach: 22,
  maxReach: 90,
  step: 3, // perimeter sampling, px
};

type Item = {
  el: HTMLElement;
  path: SVGPathElement;
  width: number;
  radius: string;
  filled: boolean;
  on: number;
  amount: number;
  x: number; // eased pointer, viewport px
  y: number;
};

// Border-color transitions would cross-fade the CSS border against the overlay; skip them.
const finishBorderTransitions = (el: HTMLElement) => {
  for (const anim of el.getAnimations()) {
    if (anim instanceof CSSTransition && anim.transitionProperty.startsWith('border')) anim.finish();
  }
};

export function PinchBorders() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const items = new Map<HTMLElement, Item>();
    const pointer = { x: 0, y: 0 };
    let frame = 0;

    // Read the border as it looks right now (hover state included), then hide the CSS one.
    const sample = (item: Item) => {
      delete item.el.dataset.pinching;
      finishBorderTransitions(item.el);
      const cs = getComputedStyle(item.el);
      item.width = parseFloat(cs.borderTopWidth) || 0;
      item.radius = cs.borderTopLeftRadius;
      const bg = cs.backgroundColor;
      item.filled = bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg);
      item.path.setAttribute('stroke', cs.borderTopColor);
      item.path.setAttribute('stroke-width', String(item.width));
      item.el.dataset.pinching = '';
      finishBorderTransitions(item.el);
    };

    const release = (item: Item) => {
      delete item.el.dataset.pinching;
      item.el.style.clipPath = '';
      finishBorderTransitions(item.el);
      item.path.remove();
      items.delete(item.el);
    };

    const draw = (item: Item) => {
      const rect = item.el.getBoundingClientRect();
      const bw = item.width;
      const short = Math.min(rect.width, rect.height);
      const radius = item.radius.endsWith('%') ? (short * parseFloat(item.radius)) / 100 : parseFloat(item.radius) || 0;
      const reach = Math.min(config.maxReach, Math.max(config.minReach, short * config.reachScale));
      const pts = roundedRectPoints(
        rect.left + bw / 2,
        rect.top + bw / 2,
        rect.width - bw,
        rect.height - bw,
        Math.max(0, radius - bw / 2),
        config.step,
      );
      let d = '';
      let clip = '';
      for (let i = 0; i < pts.length; i += 2) {
        const [x, y] = pinchPoint(pts[i], pts[i + 1], item.x, item.y, reach, config.strength, item.amount);
        d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
        // the same outline in the element's own coordinates, pushed out by half the border to its outer edge
        if (item.filled) clip += `${i ? 'L' : 'M'}${(x - rect.left + (x > rect.left + rect.width / 2 ? bw / 2 : -bw / 2)).toFixed(1)} ${(y - rect.top + (y > rect.top + rect.height / 2 ? bw / 2 : -bw / 2)).toFixed(1)}`;
      }
      item.path.setAttribute('d', `${d}Z`);
      if (item.filled) item.el.style.clipPath = `path('${clip}Z')`;
    };

    const loop = () => {
      frame = 0;
      for (const item of [...items.values()]) {
        if (item.on) {
          item.x += (pointer.x - item.x) * pinchMotion.follow;
          item.y += (pointer.y - item.y) * pinchMotion.follow;
        }
        item.amount += (item.on - item.amount) * pinchMotion.fade;
        if (!item.on && item.amount < 0.004) {
          release(item);
          continue;
        }
        draw(item);
        const following = item.on && (Math.abs(pointer.x - item.x) > 0.2 || Math.abs(pointer.y - item.y) > 0.2);
        if (following || Math.abs(item.on - item.amount) > 0.002) wake();
      }
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const wakeIfActive = () => {
      if (items.size) wake();
    };

    const pinchTarget = (node: EventTarget | null) => {
      const el = node instanceof Element ? node.closest<HTMLElement>(selector) : null;
      return el && el.dataset.pinch !== 'off' ? el : null;
    };

    const onOver = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      const el = pinchTarget(event.target);
      if (!el) return;
      let item = items.get(el);
      if (!item) {
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('fill', 'none');
        svg.append(path);
        item = { el, path, width: 0, radius: '0', filled: false, on: 1, amount: 0, x: pointer.x, y: pointer.y };
        items.set(el, item);
        sample(item);
      }
      item.on = 1;
      wake();
    };
    const onOut = (event: PointerEvent) => {
      const el = pinchTarget(event.target);
      const item = el && items.get(el);
      if (!item || (event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) return;
      item.on = 0;
      wake();
    };
    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      wakeIfActive();
    };
    // A click can change the border (e.g. a chip's aria-pressed); re-read it once React has updated.
    const onClick = () => {
      if (!items.size) return;
      setTimeout(() => {
        for (const item of items.values()) if (item.on) sample(item);
        wake();
      });
    };

    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerout', onOut, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    // Scrolling moves the element under a still pointer; :active nudges buttons down a pixel.
    document.addEventListener('scroll', wakeIfActive, { passive: true, capture: true });
    document.addEventListener('pointerdown', wakeIfActive, { passive: true });
    document.addEventListener('pointerup', wakeIfActive, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onOut);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('scroll', wakeIfActive, { capture: true });
      document.removeEventListener('pointerdown', wakeIfActive);
      document.removeEventListener('pointerup', wakeIfActive);
      document.removeEventListener('click', onClick);
      cancelAnimationFrame(frame);
      for (const item of [...items.values()]) release(item);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[44] h-full w-full overflow-visible"
    />
  );
}
