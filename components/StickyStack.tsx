'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PixelCorner } from './PixelBand';
import { InkTitle, sectionLabel } from './SectionHead';

// A ruled section with sticky stacked headings (after the "Bio/ My Story · Clients · Awards" block on gravity-design.de).
// From lg up it is three ruled columns: the section name, the headings, the content. The name and
// each heading are `position: sticky` children of one grid, each heading one row lower than the
// last. As you scroll, the headings pile up into a ruled index beside the name and stay there until
// the section ends; the one being read turns red.
// Below lg: the section name is a slim bar that sticks to the top of the window, and the parts are
// separated by hairlines.
// The stacking is CSS only. The script just marks which part is being read.
// Colours come from the page's theme tokens, so it follows light and dark like every other section.

type Item = { id: string; title: string; content: ReactNode };

type Props = {
  id: string;
  /** Section name, drawn with a trailing slash: "Work/". */
  name: string;
  /** Short section name on the red rule above it, as on the other section heads. */
  label?: string;
  items: Item[];
  /** lg: a few one-word headings at display size. md: many or long headings, set smaller. */
  size?: 'lg' | 'md';
};

// `--row` is the height of one stacked heading; heading i sticks i rows below the first.
const sizes = {
  lg: {
    row: '[--row:1.5em]',
    title: 'text-[clamp(34px,9vw,44px)] leading-[1.1] tracking-[-0.04em] font-bold lg:text-[clamp(44px,4.6vw,76px)]',
    part: 'text-[clamp(20px,2.1vw,30px)] leading-[1.4] lg:min-h-[70vh] lg:py-14',
  },
  md: {
    row: '[--row:4.25rem]',
    title: 'text-[clamp(24px,6.4vw,30px)] leading-[1.2] tracking-[-0.03em] font-bold lg:text-[clamp(18px,1.55vw,24px)] lg:font-semibold lg:tracking-[-0.02em]',
    part: 'text-[clamp(18px,1.5vw,22px)] leading-[1.5] lg:py-12',
  },
};

export function StickyStack({ id, name, label, items, size = 'lg' }: Props) {
  const [active, setActive] = useState(items[0].id);
  const root = useRef<HTMLElement>(null);

  // The part crossing a line 45% down the window is the one being read.
  useEffect(() => {
    const parts = root.current?.querySelectorAll<HTMLElement>('[data-part]');
    if (!parts?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.part!);
        }
      },
      { rootMargin: '-45% 0px -55% 0px' },
    );
    parts.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} id={id} aria-labelledby={`${id}-name`} className="band">
      {/* At the bottom left, at the foot of the column the section name sticks in. Below lg there is
          no such column, so the patch is for wide screens only. */}
      <PixelCorner at="bottom-left" look="run" className="max-lg:hidden" />
      <div className={`lg:grid lg:grid-cols-[auto_max-content_minmax(0,1fr)] ${sizes[size].row}`}>
        <div
          data-reveal
          className="pad sticky top-0 z-10 flex h-14 items-center border-b border-line bg-bg lg:top-20 lg:col-start-1 lg:row-start-1 lg:block lg:h-auto lg:self-start lg:border-0 lg:bg-transparent lg:pt-10"
        >
          {label ? <p className={`${sectionLabel} m-0 max-lg:hidden lg:mb-4`}>{label}</p> : null}
          <InkTitle
            id={`${id}-name`}
            title={`${name}/`}
            // From lg up it is the bold opening of a section title (SectionHead.tsx); it has no thin part.
            className="text-[15px] font-semibold tracking-normal lg:font-display lg:text-[clamp(34px,4.2vw,64px)] lg:leading-[1.02] lg:font-bold lg:tracking-[-0.03em]"
          />
        </div>

        {/* the heading column's rules, running the full height of the section */}
        <div aria-hidden="true" style={{ gridRow: `1 / span ${items.length}` }} className="hidden border-x border-line lg:col-start-2 lg:block" />

        {items.map((item, i) => (
          <div key={item.id} className="contents">
            <h3
              data-active={active === item.id ? '' : undefined}
              style={{ ['--i' as string]: i, gridRow: i + 1 }}
              className={`pad transition-colors duration-300 data-active:text-accent lg:sticky lg:top-[calc(5rem+var(--i)*var(--row))] lg:col-start-2 lg:flex lg:h-(--row) lg:items-center lg:self-start lg:border-x lg:border-b lg:border-line lg:bg-bg lg:px-8 ${i ? 'border-t border-line pt-10 lg:border-t-0 lg:pt-0' : 'pt-10 lg:pt-0'} ${sizes[size].title}`}
            >
              {item.title}
            </h3>
            <div
              data-part={item.id}
              style={{ gridRow: i + 1 }}
              className={`pad pt-4 pb-10 lg:col-start-3 lg:px-10 ${i < items.length - 1 ? 'lg:border-b lg:border-line' : ''} ${sizes[size].part}`}
            >
              {item.content}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
