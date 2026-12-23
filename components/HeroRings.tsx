'use client';

import { useEffect, useRef } from 'react';
import { pinchMotion, pinchPoint } from '@/lib/pinch';

// The faint concentric rings behind the hero, drawn on a canvas so they can pinch toward the pointer.
// Rings near the pointer are traced as polylines and pulled in (a lens-style pinch); the rest are plain
// arcs. Until this mounts, the CSS rings on .surface-red show instead (data-rings hides them).
// The loop sleeps once the pinch has settled.

const config = {
  centerX: 0.62, // same focal point as the old CSS rings
  centerY: 0.38,
  spacing: 46,
  lineWidth: 2,
  alpha: 0.035,
  alphaBoost: 0.09, // extra brightness where the rings bunch up under the pointer
  radius: 170, // reach of the pinch, px
  strength: 0.42, // 0..1, how far points are pulled toward the pointer
  step: 6, // polyline segment length, px
};

export function HeroRings() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    // Reduced motion keeps the static CSS rings.
    if (!canvas || !host || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    const target = { x: 0, y: 0, on: 0 };
    const pinch = { x: 0, y: 0, amount: 0 };
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * config.centerX;
      const cy = height * config.centerY;
      const maxR = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
      const { x: px, y: py, amount } = pinch;
      const reach = config.radius;
      const pointerDist = Math.hypot(px - cx, py - cy);
      const pointerAngle = Math.atan2(py - cy, px - cx);

      const base = `rgb(255 255 255 / ${config.alpha})`;
      let bright: CanvasGradient | string = base;
      if (amount >= 0.001) {
        bright = ctx.createRadialGradient(px, py, 0, px, py, reach * 1.4);
        bright.addColorStop(0, `rgb(255 255 255 / ${config.alpha + config.alphaBoost * amount})`);
        bright.addColorStop(1, base);
      }

      ctx.lineWidth = config.lineWidth;
      for (let r = config.spacing; r < maxR + config.spacing; r += config.spacing) {
        ctx.beginPath();
        // Only rings that pass near the pointer need to bend.
        if (amount < 0.001 || Math.abs(r - pointerDist) > reach * 2) {
          ctx.strokeStyle = base;
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          continue;
        }

        // Trace only the stretch within ~3 reaches of the pointer (the pull is ~0 beyond); arc the rest.
        const half = Math.min(Math.PI, (reach * 3) / r);
        const from = pointerAngle - half;
        const segments = Math.max(8, Math.ceil((2 * half * r) / config.step));
        for (let i = 0; i <= segments; i++) {
          const a = from + (2 * half * i) / segments;
          const [x, y] = pinchPoint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, px, py, reach, config.strength, amount);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        if (half < Math.PI) ctx.arc(cx, cy, r, pointerAngle + half, from + Math.PI * 2);
        ctx.strokeStyle = bright;
        ctx.stroke();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const loop = () => {
      pinch.x += (target.x - pinch.x) * pinchMotion.follow;
      pinch.y += (target.y - pinch.y) * pinchMotion.follow;
      pinch.amount += (target.on - pinch.amount) * pinchMotion.fade;
      draw();
      const settled =
        Math.abs(target.on - pinch.amount) < 0.002 &&
        Math.abs(target.x - pinch.x) < 0.3 &&
        Math.abs(target.y - pinch.y) < 0.3;
      frame = settled ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    // The hero's box, read when the pointer enters and after a scroll or resize, never per move.
    let rect: DOMRect | null = null;
    const forget = () => {
      rect = null;
    };

    const onMove = (event: PointerEvent) => {
      rect ??= host.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      if (!target.on) {
        // Start the pinch where the pointer enters instead of sliding in from the last spot.
        pinch.x = target.x;
        pinch.y = target.y;
      }
      target.on = 1;
      wake();
    };
    const onLeave = () => {
      target.on = 0;
      rect = null;
      wake();
    };

    const observer = new ResizeObserver(() => {
      rect = null;
      resize();
    });
    observer.observe(host);
    resize();
    host.dataset.rings = '';

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerdown', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointercancel', onLeave);
    window.addEventListener('scroll', forget, { passive: true });
    return () => {
      window.removeEventListener('scroll', forget);
      observer.disconnect();
      cancelAnimationFrame(frame);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointercancel', onLeave);
      delete host.dataset.rings;
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
