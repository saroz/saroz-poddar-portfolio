import type { ReactNode } from 'react';
import { PixelCorner, type PixelLook } from './PixelBand';
import { InkTitle, sectionLabel, sectionTitle } from './SectionHead';

type Props = {
  id: string;
  label: string;
  title: string;
  intro?: ReactNode;
  /** A large decorative glyph on the right of the head (the principles band uses a quote mark). */
  mark?: string;
  /** The pattern and movement of the pixel patch at the right of the head; each section has its own. */
  pixels?: PixelLook;
  children: ReactNode;
  className?: string;
};

/**
 * A section that opens like a chapter: a short name on a red rule, then the title, a step smaller
 * than the hero headline, on two lines: the opening words bold, the rest thin on a line of its own
 * (sectionTitle in SectionHead.tsx).
 * A patch of pixel squares sits on the rule at the right, in a different pattern per section (`pixels`). The title is inked character by character
 * as it scrolls up the window, and fades back when scrolled down again (ScrollInk.tsx). The red rule
 * draws in once when the head enters view (Reveal.tsx).
 */
export function Band({ id, label, title, intro, mark, pixels, children, className }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`band ${className ?? ''}`}>
      <header
        data-reveal
        className="pad relative grid gap-[clamp(12px,1.4vw,20px)] overflow-hidden border-b border-line pt-[clamp(28px,3vw,48px)] pb-[clamp(20px,2.2vw,36px)]"
      >
        <PixelCorner at="head" look={pixels} />
        {mark ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[var(--pad)] bottom-0 translate-y-[22%] font-display text-[clamp(200px,26vw,400px)] leading-[0.8] font-extrabold text-ink/8 select-none"
          >
            {mark}
          </span>
        ) : null}
        <p className={sectionLabel}>{label}</p>
        {/* Two columns only when there is a description to put beside the title. */}
        <div className={`grid items-end gap-6 ${intro ? 'min-[900px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] min-[900px]:gap-16' : ''}`}>
          <InkTitle
            id={`${id}-title`}
            title={title}
            className={sectionTitle}
          />
          {intro ? <p className="max-w-[30rem] pb-[0.6em] text-[17px] text-muted">{intro}</p> : null}
        </div>
      </header>
      {children}
    </section>
  );
}
