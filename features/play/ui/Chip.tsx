import type { ReactNode } from 'react';

// A pressable option chip (track and level pickers). Solid ink when selected; Tailwind only, so the
// feature doesn't depend on the site's .chip CSS.
export function Chip({
  pressed,
  onClick,
  children,
  sub,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  sub?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      data-pinch=""
      className="grid min-h-11 content-center justify-items-start gap-0.5 rounded-[6px] border border-line bg-surface px-3.5 py-2 text-left text-[14px] text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg"
    >
      <span>{children}</span>
      {sub ? <span className="font-mono text-[11px] opacity-70">{sub}</span> : null}
    </button>
  );
}
