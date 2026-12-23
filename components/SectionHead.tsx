import { Fragment, type ElementType } from 'react';

// The two pieces every section head shares (Band, StickyStack, CareerGraph):
// a short name on a red rule, and a title that is inked character by character as it scrolls up
// the window (ScrollInk.tsx). The rule draws in once when the nearest [data-reveal] ancestor enters
// view (Reveal.tsx), then wipes and redraws every few seconds (rule-wipe in globals.css).

/** Classes for the section name: put them on a <p> inside a [data-reveal] element. */
export const sectionLabel =
  "sec-name flex items-center gap-4 text-[15px] tracking-wider uppercase font-medium text-ink before:h-0.5 before:w-10 before:origin-left before:bg-accent before:content-['']";

/**
 * Classes for a section title, the same on every section head but the experience graph's: one size,
 * and two lines in two weights. The opening words are bold (`titleStrong`, applied by InkTitle to
 * the part of the title before its "|"); the rest is on a second line and thin: weight 200, the
 * lightest Karla has. Both lines share the title's letter-spacing. The experience graph's heading has
 * its own size and a red first line, but the same two weights.
 */
export const sectionTitle = 'font-display text-[clamp(34px,4.2vw,64px)] leading-[1.02] font-extralight tracking-[-0.05em]';
export const titleStrong = 'font-bold tracking-[-0.04em]';

type Props = {
  /** A "|" ends the bold first line: "How we'll | work together". With no "|" the title is set as one piece. */
  title: string;
  /** A bold opening line in the accent colour, before the title (the graph's heading). */
  lead?: string;
  id?: string;
  as?: ElementType;
  className?: string;
  /** Set when the text can change (the graph's arrangements): the longest length it can have. */
  inkLength?: number;
  /** Keeps the two weights on one line instead of two (the terms and privacy pages). */
  oneLine?: boolean;
};

export function InkTitle({ title: raw, lead, id, as: Tag = 'h2', className, inkLength, oneLine }: Props) {
  const [strong, rest] = raw.includes('|') ? raw.split('|').map((part) => part.trim()) : [null, null];
  const title = strong === null ? raw : `${strong} ${rest}`;
  // Every character (spaces included) gets an index; ScrollInk compares it with the scroll progress.
  // The index runs on from the lead into the title, so the ink crosses both in reading order.
  let index = 0;
  const ink = (text: string) => {
    const words = text.replace(/'/g, '’').split(' ');
    return words.map((w, wi) => (
      <Fragment key={wi}>
        <span aria-hidden="true" className="whitespace-nowrap">
          {[...w].map((ch) => (
            <span
              key={index}
              style={{ ['--i' as string]: index++ }}
              className="opacity-[clamp(0.1,calc((var(--p)_-_var(--i))_/_var(--s,6)),1)]"
            >
              {ch}
            </span>
          ))}
        </span>
        {wi < words.length - 1 ? (index++, ' ') : null}
      </Fragment>
    ));
  };
  // A "\n" in the title starts a new line ("Tech words,\nmade simple").
  const lines = title.split('\n');
  const full = (lead ? `${lead} ${title}` : title).replace(/\n/g, ' ');

  return (
    <Tag
      id={id}
      aria-label={full}
      data-scroll-ink={inkLength ?? full.length}
      // --p ships large so the title is fully inked without JS; ScrollInk takes over on mount
      style={{ ['--p' as string]: 9999 }}
      className={className}
    >
      {lead ? <span className={`block text-accent ${titleStrong}`}>{ink(lead)}</span> : null}
      {lead ? (index++, null) : null}
      {strong !== null ? (
        <>
          <span className={`${oneLine ? '' : 'block '}${titleStrong}`}>{ink(strong)}</span>
          {(index++, oneLine ? ' ' : null)}
          <span className={oneLine ? undefined : 'block'}>{ink(rest!)}</span>
        </>
      ) : lines.length === 1
        ? ink(title)
        : lines.map((line, li) => (
            <span key={li} className="block">
              {li ? (index++, null) : null}
              {ink(line)}
            </span>
          ))}
    </Tag>
  );
}
