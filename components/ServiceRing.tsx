import type { CSSProperties } from 'react';
import { Icon, type IconName } from './Icon';

// A small ring with an icon inside, at the start of a line on a service card ("Good for", "Done
// before"). On the pinned row the ring is an empty track until its card becomes the one being read,
// then it runs round once (svc-ring in globals.css); `order` makes the second ring start after the
// first. Everywhere else, and with reduced motion, it is drawn full. It does not loop. The drawing is
// 32px, so the repaint while it runs is small.
// It reads the card's colour tokens: red on a plain card, white on the red one.
export function ServiceRing({ icon, order = 0 }: { icon: IconName; order?: number }) {
  return (
    <span aria-hidden="true" style={{ '--i': order } as CSSProperties} className="relative grid size-8 shrink-0 place-items-center text-accent">
      <svg viewBox="0 0 32 32" fill="none" className="absolute inset-0 size-full -rotate-90">
        <circle cx="16" cy="16" r="14.5" stroke="var(--line-strong)" strokeWidth="1" />
        <circle className="svc-ring" cx="16" cy="16" r="14.5" stroke="currentColor" strokeWidth="2" pathLength={100} strokeDasharray="100 200" />
      </svg>
      <Icon name={icon} className="size-4 text-ink" />
    </span>
  );
}
