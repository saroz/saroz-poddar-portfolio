// Shared "pinch" lens: points near the pointer are pulled toward it with a gaussian falloff.
// Used by the hero rings (HeroRings) and by every pinchable border (PinchBorders).

export const pinchMotion = {
  follow: 0.16, // pointer smoothing per frame
  fade: 0.08, // how quickly the pinch grows in / relaxes out
};

/** Where (x, y) lands when pinched toward (px, py). `amount` is 0..1 (eased in/out), `strength` 0..1. */
export function pinchPoint(
  x: number,
  y: number,
  px: number,
  py: number,
  reach: number,
  strength: number,
  amount: number,
): [number, number] {
  const dx = px - x;
  const dy = py - y;
  const pull = strength * amount * Math.exp(-(dx * dx + dy * dy) / (reach * reach));
  return [x + dx * pull, y + dy * pull];
}

/** Points around a rounded rectangle, roughly `step` px apart, starting at the top-left corner's end. */
export function roundedRectPoints(x: number, y: number, w: number, h: number, r: number, step: number): number[] {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const points: number[] = [];
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let i = 0; i < n; i++) points.push(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n);
  };
  const corner = (cx: number, cy: number, from: number) => {
    if (r === 0) return;
    const n = Math.max(2, Math.ceil((Math.PI * r) / 2 / step));
    for (let i = 0; i < n; i++) {
      const a = from + ((Math.PI / 2) * i) / n;
      points.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  };
  line(x + r, y, x + w - r, y);
  corner(x + w - r, y + r, -Math.PI / 2);
  line(x + w, y + r, x + w, y + h - r);
  corner(x + w - r, y + h - r, 0);
  line(x + w - r, y + h, x + r, y + h);
  corner(x + r, y + h - r, Math.PI / 2);
  line(x, y + h - r, x, y + r);
  corner(x + r, y + r, Math.PI);
  return points;
}
