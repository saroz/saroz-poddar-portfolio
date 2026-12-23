import { copy, profile } from '@/content/resume';
import { Button } from './Button';
import { PageFoot } from './PageFoot';
import { PixelCorner, type PixelLook } from './PixelBand';
import { InkTitle, sectionLabel, sectionTitle } from './SectionHead';

const text = copy.legal;

type Props = {
  /** A "|" ends the bold part, as in a section title, but here both parts stay on one line: "Terms | of Service". */
  title: string;
  sections: { heading: string; body: string[] }[];
  /** The pattern and movement of the pixel patch at the right of the head; each page has its own. */
  pixels: PixelLook;
};

// The centred box the head's text and the text column share.
const column = 'mx-auto w-full max-w-[52rem] border-x px-5 sm:px-8 lg:px-12';

// The terms page and the privacy page: the same head as the other pages, then numbered sections in
// one readable column in the middle of the frame.
export function LegalPage({ title, sections, pixels }: Props) {
  return (
    <>
      {/* A rule above the head (right under the site header) and one below it, each with a
          registration mark where it meets the frame rails, as on a home page band. */}
      <header className="pad relative border-y border-line">
        <span aria-hidden="true" className="reg -top-1.5 -left-1.5" />
        <span aria-hidden="true" className="reg -top-1.5 -right-1.5" />
        <span aria-hidden="true" className="reg -bottom-1.5 -left-1.5" />
        <span aria-hidden="true" className="reg -right-1.5 -bottom-1.5" />
        {/* the pixel patch of a home page section head, on the rule at the right */}
        <PixelCorner at="head" look={pixels} />
        {/* The same box as the text column below (width, padding and rails), so the date and the title
            start on the same line as the text and the two rails run from the top rule to the end of
            the page. A mark sits where each rail meets the top rule. */}
        {/* The head itself is a home page section head (Band.tsx): the same spacing, the name on a red
            rule that draws in and wipes (data-reveal), and the two-line title inked as it scrolls. */}
        <div
          data-reveal
          className={`${column} relative grid gap-[clamp(12px,1.4vw,20px)] border-line pt-[clamp(28px,3vw,48px)] pb-[clamp(20px,2.2vw,36px)]`}
        >
          <span aria-hidden="true" className="reg -top-1.5 -left-1.5" />
          <span aria-hidden="true" className="reg -top-1.5 -right-1.5" />
          <p className={sectionLabel}>{text.updated(text.date)}</p>
          <InkTitle as="h1" oneLine title={title} className={sectionTitle} />
        </div>
      </header>

      {/* The text column sits between two rails of its own, with a mark where each rail meets the
          head's rule and one where it ends. A rule across the full frame closes the page under the
          column, with a mark at each end where it meets the frame rails. */}
      <div className="pad relative border-b border-line">
        <span aria-hidden="true" className="reg -bottom-1.5 -left-1.5" />
        <span aria-hidden="true" className="reg -right-1.5 -bottom-1.5" />
        <div className={`${column} relative grid gap-12 border-line py-14 lg:py-20`}>
          <span aria-hidden="true" className="reg -top-1.5 -left-1.5" />
          <span aria-hidden="true" className="reg -top-1.5 -right-1.5" />
          <span aria-hidden="true" className="reg -bottom-1.5 -left-1.5" />
          <span aria-hidden="true" className="reg -right-1.5 -bottom-1.5" />
          <ol className="m-0 grid list-none gap-10 p-0">
            {sections.map((section, i) => (
              <li key={section.heading} className="grid gap-3">
                <h2 className="flex items-baseline gap-4 text-[22px] leading-[1.2] font-bold tracking-[-0.02em]">
                  <span aria-hidden="true" className="text-sm font-semibold tracking-normal text-accent tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {section.heading}
                </h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="m-0 text-[17px] text-muted">
                    {paragraph}
                  </p>
                ))}
              </li>
            ))}
          </ol>
          {profile.email ? (
            <p className="m-0 text-[17px] text-muted">
              {text.questions}{' '}
              <a href={`mailto:${profile.email}`} className="break-all text-ink underline underline-offset-4 hover:text-accent">
                {profile.email}
              </a>
              .
            </p>
          ) : null}
          <div>
            <Button href="/" variant="outline" size="sm" lead="arrow-left">
              {text.back}
            </Button>
          </div>
        </div>
      </div>
      {/* The same foot as the home page (copyright, terms, privacy, cookie settings). The rule above
          it is the column's closing rule; the bottom padding of <main> keeps it clear of the dock. */}
      <PageFoot />
    </>
  );
}
