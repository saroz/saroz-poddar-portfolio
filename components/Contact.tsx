import { copy, profile } from '@/content/resume';
import { ContactForm } from './ContactForm';
import { NepalSkyline } from './NepalSkyline';
import { PageFoot } from './PageFoot';
import { PixelBand, PixelCorner } from './PixelBand';
import { InkTitle, sectionLabel, sectionTitle } from './SectionHead';

const text = copy.contact;

// The small type of this half follows the page it was modelled on: widely spaced capitals, in the
// font-mono role (which is the site's one typeface now, not a monospace). A label is 12px and a
// little muted; what it names (the address, the email) is 3px larger and full strength.
const caps = 'leading-[1.5]';
const directLabel = `m-0 ${caps} text-[12px] text-on-red/70 uppercase`;
const directValue = `m-0 ${caps} text-[15px] tracking-[0.06em] mt-2 font-normal`;

// The other ways to reach me: where I am, and under it my email.
function Direct() {
  return (
    <div className="grid gap-[clamp(20px,2.4vw,32px)]">
      <h3 className="font-display text-[clamp(28px,3vw,44px)] leading-[1.05] font-bold tracking-[-0.04em]">{text.directTitle}</h3>
      <dl className="m-0 grid gap-6">
        <div>
          <dt className={directLabel}>
            {text.locationLabel}
          </dt>
          <dd className={directValue}>{text.location}</dd>
        </div>
        {profile.email ? (
          <div>
            <dt className={directLabel}>
              {text.emailLabel}
            </dt>
            <dd className={`${directValue} break-all`}>
              <a href={`mailto:${profile.email}`} className="rule-link">
                {profile.email}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

// The closing section, in two halves on wide screens. The left half is red and stays in the window:
// pixel squares in its top-left corner, my address and under it my email in the middle, and a dim line
// drawing of Kathmandu along its foot, from edge to edge. The right half is the heading and the form.
// On narrower screens it is one column: the pixel band, the heading, the form, then a red block with
// the address and email, and the drawing. Under all of it, across the full width, is the foot of the
// page: the copyright line on the left and the legal links on the right.
// --accent is the text colour of the red surface (white on red), so the pixels and the link underline read on it.
export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="band">
      <div className="lg:hidden">
        <PixelBand at="top" />
      </div>
      <div className="grid lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-screen flex-col overflow-hidden bg-red text-on-red [--accent:var(--on-red)]">
            <PixelCorner at="top-left" />
            <div className="pad my-auto">
              <Direct />
            </div>
            <NepalSkyline className="block w-full opacity-45" />
          </div>
        </div>

        <div className="pad relative grid gap-[clamp(28px,3vw,48px)] pt-[clamp(24px,3vw,48px)] pb-[clamp(40px,4.5vw,72px)]">
          {/* Below lg the pixel band above already does this job. */}
          <PixelCorner at="top-right" look="corner" className="max-lg:hidden" />
          <div data-reveal className="grid gap-[clamp(12px,1.4vw,20px)]">
            <p className={sectionLabel}>{text.label}</p>
            {/* The same head as every other section (Band.tsx): the name on a red rule, then the
                title at the same size on two lines, inked character by character as it scrolls up the
                window. */}
            <InkTitle id="contact-title" title={text.title} className={sectionTitle} />
          </div>

          <ContactForm />

        </div>
      </div>
      {/* In one column, a red block closes the section: the address and email, the drawing. */}
      <div className="bg-red text-on-red [--accent:var(--on-red)] lg:hidden">
        <div className="pad grid gap-10 pt-10 pb-4">
          <Direct />
        </div>
        <NepalSkyline className="block w-full opacity-45" />
      </div>
      {/* The foot of the page, across the full width under both halves. Below xl the dock (fixed,
          bottom centre) is wide enough to lie over this row at the end of the page, so the row is
          taller there and its text stops above the dock. */}
      <PageFoot className="border-t border-line max-xl:pb-24" />
      {/* Closing rule with its + marks: the last section has no band after it to draw one. */}
      <div aria-hidden="true" className="band" />
    </section>
  );
}
