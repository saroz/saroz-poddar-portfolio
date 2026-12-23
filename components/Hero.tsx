import { getImageProps } from 'next/image';
import portrait from '@/assets/portrait.webp';
import { copy, profile } from '@/content/resume';
import { imagePath } from '@/lib/seo';
import { site } from '@/content/site.config';
import { HeroRings } from './HeroRings';
import { Button } from './Button';

// The portrait shows at every width. From lg up it stands in its own column on the right. Below lg the
// figure stands half off the right edge, behind the content, and the text lies over it.
const { props: portraitProps } = getImageProps({
  // A picture named in .env brings no size with it, so it is laid out like the default one.
  src: site.portrait ? imagePath(site.portrait) : portrait,
  width: portrait.width,
  height: portrait.height,
  alt: copy.hero.portraitAlt,
  loading: 'eager',
  fetchPriority: 'high',
});

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title">
      {/* Full window width, pulled up under the header (h-20) so the red runs to the top edge. */}
      <div className="surface-red bleed relative -mt-20 overflow-hidden">
        <HeroRings />
        {/* From lg up: one window tall, capped at 840px (a minimum, so a short window grows the hero instead of
            clipping the text). Below lg the height is auto: the text column's padding and content set it. */}
        <div className="frame-inner grid min-h-[80vh] lg:min-h-[min(100svh,840px)] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {/* Below lg the text lies over the portrait and starts just under the header, beside the face: the
              head is narrow and sits at the right edge, so lines up to about three quarters of the width clear it. */}
          <div className="pad relative z-10 flex min-w-0 flex-col justify-end pt-28 pb-12 sm:pt-40 sm:pb-16 lg:justify-center lg:pt-32 lg:pb-24">
            {/* Phones: capped so the line breaks before it reaches the hair. */}
            <p className="font-thin text-[11px] leading-[1.6] tracking-[2px] text-on-red/90 uppercase max-sm:max-w-[16rem] sm:text-xs sm:tracking-[3px]">
              {profile.role}{' '}
            </p>
            <h1
              id="hero-title"
              className="mt-4 text-[clamp(1.875rem,9.4vw,2.25rem)] leading-[1.06] font-extrabold tracking-[-0.045em] sm:mt-6 sm:text-[clamp(2.25rem,4.6vw,4.875rem)]"
            >
              {copy.hero.title}
              <br />
              <span className="text-on-red/60">{copy.hero.titleEnd}</span>
            </h1>
            {/* Phones: the right padding keeps line ends off the strip of white shirt at the edge. */}
            <p className="mt-5 max-w-xl text-base leading-[1.2] font-thin text-on-red/90 max-sm:pr-7 sm:mt-7 sm:leading-[1.9] lg:max-w-[80%]">
              <span className="font-semibold">{profile.experience}</span>
              {copy.hero.body}
            </p>
            {/* Phones: one full-width button. From sm up it takes its own width. */}
            <div className="mt-8 flex sm:mt-10 capitalize">
              <Button href="#work" tone="onRed" arrow="arrow-right">
                {copy.hero.cta}
              </Button>
            </div>
          </div>

          {/* Below lg the figure stands on the right edge, centred on it, so its left half shows and the
              rest is cut off by the hero. The text lies over it; the mask fades the lower suit so the
              paragraph and the button read cleanly. */}
          <div className="relative min-w-0 max-lg:pointer-events-none max-lg:absolute max-lg:inset-x-0 max-lg:top-16 max-lg:bottom-0 max-lg:[mask-image:linear-gradient(#000_45%,rgb(0_0_0/0.35)_85%)]">
            <img
              {...portraitProps}
              className="absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 drop-shadow-[0_24px_30px_rgba(0,0,0,0.35)] select-none max-lg:left-full max-lg:h-[92%] lg:h-[86%]"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
