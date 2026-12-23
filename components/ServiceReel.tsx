'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { copy, routes } from '@/content/resume';
import { track as record } from '@/lib/analytics';
import { scrollToY } from '@/lib/scroll';
import { Button } from './Button';
import { Icon } from './Icon';
import { PixelCorner } from './PixelBand';
import { InkTitle, sectionLabel, sectionTitle } from './SectionHead';
import { ServiceFlow } from './ServiceFlow';

// The services as a reel (an experiment; NeedRouter.tsx is the plain grid it replaces, kept unused).
// The head is Band.tsx's: the name on the red rule, then the title and intro. Only the name's bar
// sticks to the top of the window; the title and intro scroll away under it. Then the stage with the
// cards sticks under the bar, filling the rest of the window, and while it is held, scrolling down
// slides the row to the left instead. The services are not cards: they are full-height columns in the
// site's ruled style, divided by hairlines with a registration mark (+) at the top and foot of each
// line (.reg in globals.css). The column being read turns red. The row does not follow the scroll
// position exactly: it eases after it (EASE), so a turn of the wheel ends in a glide. A red ring
// shows how far along the row is; it follows the mouse while the pointer is over the stage, rests
// in the corner otherwise, and goes away once the row has finished. A count sits in the bar.
// After the last card the row rests for a short stretch (HOLD), then the section scrolls away like
// any other: nothing jumps, the smooth scroller (SmoothScroll.tsx) carries it on.
// The pinning is CSS: one sticky pane holds the bar, the head and the stage, and sticks far enough
// above the window's top edge that the stage sits right under the bar, which is sticky inside it.
// The script only turns scroll distance into transforms, once per frame, written straight onto the
// elements that move (a CSS variable per card made the browser restyle everything inside the card
// on every frame). Positions are measured on resize and when the section comes into view, never
// while scrolling.
// Without JS, with reduced motion, or when a column's content is too tall for it, nothing is pinned:
// the section is a head with a plain sideways scroller under it (swipe, trackpad or scrollbar).

// Height of the sticky bar that holds the section name (h-14).
const BAR = 56;
// Scroll distance for which the finished row stays put, as a share of the window's height.
const HOLD = 0.3;
// How quickly the row catches up with the scroll position, and the ring with the mouse (share of
// the gap closed per frame; lower = a longer, softer glide).
const EASE = 0.11;
const RING_EASE = 0.16;

const two = (n: number) => String(n).padStart(2, '0');

// The layers of a card (number, title, text, who it suits, actions): each is shifted sideways
// by the card's distance from rest times its own rate, in px. The order is the order of the
// [data-drift] elements.
const DRIFT = [-30, 35, 20, 20, 10];
const drift = 'group-data-pin/reel:will-change-transform';
// The number and the heading at the top of a column: the same on its face and on its back.
const numberCls = 'text-sm font-semibold text-red-hi tabular-nums dark:text-accent';
const titleCls =
  'text-[clamp(24px,2.3vw,36px)] leading-[1.12] font-bold tracking-[-0.03em] group-data-pin/reel:text-[clamp(22px,1.9vw,30px)] roomy:group-data-pin/reel:text-[clamp(32px,2.1vw,40px)] [@media(max-height:820px)]:group-data-pin/reel:text-[22px]';

// A service is a column as tall as the stage, with a hairline on its left (the frame's rail stands in
// for the first one). The lines run to the foot of the stage, which is the next section's top rule
// once the row lets go; the content stops short of it, clear of the dock (DockNav.tsx).
// Clicking a column that is not the one being read moves the row one step towards it: a column on
// the left brings the previous one, a column on the right the next. Clicking the one being read
// does nothing.
// In a tall window the content does not fill the column, so it is split: the service at the top,
// who it suits and the buttons at the foot, and on a large screen (roomy:) the type is a size up.
// The column being read is red, and the colour tokens inside it switch to white-on-red (the same way
// the header does over the hero). Everything inside reads the tokens, so nothing else changes. The
// tokens are set on the inner box, which turns clear to show the card's red: the card's own red is
// one of the tokens, so it cannot be set on the element that overrides them.
// Only the card's own red fades in; the text inside switches at once. A colour transition on every
// piece of text was half of the section's styling cost while scrolling.
const redCard = 'group-data-pin/reel:data-active:bg-red-hi';
const onRed =
  'group-data-pin/reel:group-data-active/card:bg-transparent group-data-pin/reel:group-data-active/card:[--ink:var(--on-red)] group-data-pin/reel:group-data-active/card:[--muted:color-mix(in_srgb,var(--on-red)_86%,transparent)] group-data-pin/reel:group-data-active/card:[--line:color-mix(in_srgb,var(--on-red)_30%,transparent)] group-data-pin/reel:group-data-active/card:[--line-strong:color-mix(in_srgb,var(--on-red)_55%,transparent)] group-data-pin/reel:group-data-active/card:[--accent:var(--on-red)] group-data-pin/reel:group-data-active/card:[--red-hi:var(--on-red)] group-data-pin/reel:group-data-active/card:text-on-red';

// The heading on the back ("How the project goes"): the title's sizes less 3px, and medium, not bold.
const backTitleCls =
  'text-[length:calc(clamp(24px,2.3vw,36px)-3px)] leading-[1.12] font-medium tracking-[-0.03em] group-data-pin/reel:text-[length:calc(clamp(22px,1.9vw,30px)-3px)] roomy:group-data-pin/reel:text-[length:calc(clamp(32px,2.1vw,40px)-3px)] [@media(max-height:820px)]:group-data-pin/reel:text-[19px]';

export function ServiceReel() {
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  // The card turned over to its timeline ("Know more"), if any. Moving on to another card turns it back.
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => setOpen(null), [active]);
  // Keyboard focus follows the turn: to "Back" when a card opens, to its "Know more" when it closes.
  const turned = useRef<number | null>(null);
  useEffect(() => {
    const was = turned.current;
    turned.current = open;
    const target = open !== null ? `[data-details="${open}"] button` : was !== null ? `[data-more="${was}"] button` : null;
    if (target) wrap.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const w = wrap.current;
    const t = track.current;
    const r = ring.current;
    const stage = t?.parentElement;
    const pane = stage?.parentElement;
    const arc = r?.querySelector<SVGCircleElement>('[data-arc]');
    if (!w || !t || !r || !stage || !pane || !arc) return;
    const spacer = pane.firstElementChild as HTMLElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const cards = [...t.querySelectorAll<HTMLElement>('[data-index]')];
    const layers = cards.map((c) => [...c.querySelectorAll<HTMLElement>('[data-drift]')]);
    const faces = cards.map((c) => c.querySelector<HTMLElement>('[data-face]')!);
    const last = cards.length - 1;

    let start = 0; // scroll position at which the stage sticks under the bar
    let stuckAt = 0; // scroll position at which the bar sticks
    let next = 0; // scroll position of the next section
    let travel = 0; // how far the row slides
    let hold = 0; // how long the finished row rests, in px of scroll
    let x = 0; // how far the row has slid: eases towards the scroll position
    let snap = true; // put the row where the scroll position says, without easing
    let view = 0; // width of the stage
    let stageLeft = 0; // the stage's left edge in the window
    let centres: number[] = []; // each card's centre along the row
    let tops: number[] = []; // each card's top in the stage, at rest
    let heights: number[] = [];
    let cardW = 0;
    let vh = 0;
    let settled = 0; // -1 well above the section, 1 well below it, with nothing left to update
    let frame = 0;
    let index = 0;
    let holding = false;
    let stuck = false;
    let shown = false; // the ring is showing
    let dash = '';
    const drifts = cards.map(() => NaN); // each card's distance from rest, as last drawn

    // The ring: at rest in the stage's corner, or following the mouse while the row is sliding and
    // the pointer is over the stage. Its loop stops once it has caught up.
    const home = { x: 0, y: 0 }; // the ring's centre at rest, in the window, while the stage is held
    const pointer = { x: 0, y: 0 };
    const at = { x: 0, y: 0 }; // how far the ring is from rest
    let over = false; // the pointer is over the stage
    let onCard = false; // the ring is over the red card, so it is drawn white
    let ringFrame = 0;
    // The ring is red, and so is the card being read: over that card it turns white. Worked out from
    // the measured positions, since the cards slide under a pointer that is not moving.
    const tint = () => {
      let red = false;
      if (shown && over) {
        const left = stageLeft + centres[index] - cardW / 2 - x;
        const top = BAR + tops[index];
        red = pointer.x >= left && pointer.x <= left + cardW && pointer.y >= top && pointer.y <= top + heights[index];
      }
      if (red !== onCard) r.toggleAttribute('data-on-red', (onCard = red));
    };
    const ringLoop = () => {
      const follow = shown && over;
      const tx = follow ? pointer.x - home.x : 0;
      const ty = follow ? pointer.y - home.y : 0;
      at.x += (tx - at.x) * RING_EASE;
      at.y += (ty - at.y) * RING_EASE;
      const done = Math.abs(tx - at.x) < 0.2 && Math.abs(ty - at.y) < 0.2;
      r.style.transform = done && !follow ? '' : `translate3d(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px,0)`;
      ringFrame = done ? 0 : requestAnimationFrame(ringLoop);
    };
    const wake = () => {
      if (!ringFrame && travel) ringFrame = requestAnimationFrame(ringLoop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !travel) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      over = stage.contains(e.target as Node);
      tint();
      if (shown && over) wake();
    };

    const update = () => {
      frame = 0;
      if (!travel) return;
      const y = window.scrollY;
      const target = Math.min(travel, Math.max(0, y - start));
      // Far from the section there is nothing to move: do the work once, then skip until it is near again.
      const zone = y < stuckAt - vh ? -1 : y > next + vh ? 1 : 0;
      if (zone) snap = true;
      if (zone && zone === settled && x === target) return;
      settled = zone;

      // The row eases towards where the scroll position puts it, and this runs again next frame
      // until it has arrived.
      x = snap || Math.abs(target - x) < 0.3 ? target : x + (target - x) * EASE;
      snap = false;
      if (x !== target) frame = requestAnimationFrame(update);
      const p = x / travel;
      t.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;

      // data-stuck: the bar is stuck (it shows its rule and the count).
      const s = y >= stuckAt;
      if (s !== stuck) w.toggleAttribute('data-stuck', (stuck = s));
      // data-hold: from the bar sticking to the row letting go. The site header stays away meanwhile
      // (globals.css), so the bar keeps one position instead of stepping down and up with it.
      const h = s && y <= start + travel + hold;
      if (h !== holding) w.toggleAttribute('data-hold', (holding = h));
      // data-ring: the ring shows while the row is sliding, and goes once it has finished.
      const ringOn = y >= start && target < travel;
      if (ringOn !== shown) {
        w.toggleAttribute('data-ring', (shown = ringOn));
        wake();
      }
      const off = (100 * (1 - p)).toFixed(1);
      if (off !== dash) arc.style.strokeDashoffset = dash = off;

      // Per card: d is how far its centre is from the zone where it is fully in view, in stage widths
      // (the layers inside drift by it). A card well outside the stage is left alone.
      const rest = Math.max(0, (view - cardW) / 2);
      for (let i = 0; i <= last; i++) {
        const away = centres[i] - x - view / 2;
        if (Math.abs(away) > view && Math.abs(drifts[i]) === 1) continue;
        const d = Math.max(-1, Math.min(1, (Math.sign(away) * Math.max(0, Math.abs(away) - rest)) / view));
        if (d === drifts[i]) continue;
        drifts[i] = d;
        layers[i].forEach((el, j) => (el.style.transform = `translate3d(${(d * DRIFT[j]).toFixed(1)}px,0,0)`));
      }

      // The card being read: the one nearest a point that moves from the first card's starting place
      // to the last card's final place as the row slides.
      const focal = centres[0] + (centres[last] - travel - centres[0]) * p;
      let near = 0;
      for (let i = 1; i <= last; i++) {
        if (Math.abs(centres[i] - x - focal) < Math.abs(centres[near] - x - focal)) near = i;
      }
      if (near !== index) setActive((index = near));
      tint();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const unpin = () => {
      travel = 0;
      holding = stuck = shown = onCard = false;
      for (const a of ['data-pin', 'data-hold', 'data-stuck', 'data-ring']) w.removeAttribute(a);
      for (const v of ['--travel', '--hold', '--pane-top']) w.style.removeProperty(v);
      t.style.removeProperty('transform');
      r.style.removeProperty('transform');
      r.removeAttribute('data-on-red');
      layers.forEach((els, i) => {
        els.forEach((el) => el.style.removeProperty('transform'));
        drifts[i] = NaN;
      });
    };

    // Where the section sits in the document. The pane is the wrapper's first child, so it belongs
    // at the wrapper's top; it sticks with the stage right under the bar.
    const place = () => {
      const docTop = w.getBoundingClientRect().top + window.scrollY;
      stuckAt = docTop + spacer.offsetHeight;
      start = docTop + stage.offsetTop - BAR;
      next = docTop + w.offsetHeight;
    };

    const measure = () => {
      if (reduce.matches) return unpin();
      // Lay the stage out as it would be when pinned, with the row at rest, then check that every
      // column's content fits its height before keeping it.
      w.setAttribute('data-pin', '');
      t.style.removeProperty('transform');
      r.style.removeProperty('transform');
      drifts.fill(NaN);
      view = stage.clientWidth;
      const slide = t.offsetWidth - view;
      if (slide <= 0 || faces.some((face) => face.scrollHeight > face.clientHeight + 1)) return unpin();
      // The pane sticks this far above the top of the window: the stage then sits under the bar.
      w.style.setProperty('--pane-top', `${BAR - stage.offsetTop}px`);

      vh = window.innerHeight;
      travel = slide;
      hold = Math.round(vh * HOLD);
      w.style.setProperty('--travel', `${travel}px`);
      w.style.setProperty('--hold', `${hold}px`);
      const stageBox = stage.getBoundingClientRect();
      const left = t.getBoundingClientRect().left;
      const boxes = cards.map((c) => c.getBoundingClientRect());
      stageLeft = stageBox.left;
      centres = boxes.map((b) => b.left - left + b.width / 2);
      tops = boxes.map((b) => b.top - stageBox.top);
      heights = boxes.map((b) => b.height);
      cardW = boxes[0].width;
      const ringBox = r.getBoundingClientRect();
      home.x = ringBox.left + ringBox.width / 2;
      home.y = BAR + ringBox.top - stageBox.top + ringBox.height / 2;
      at.x = at.y = 0;
      settled = 0;
      snap = true;
      place();
      update();
    };

    // Tabbing to a control in a card that is off to the side scrolls the page to where that card
    // shows. Keyboard focus only: a click on a button in a card must not move the page.
    const onFocus = (e: FocusEvent) => {
      if (!travel || !(e.target as HTMLElement).matches(':focus-visible')) return;
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-index]');
      if (!card) return;
      const to = centres[Number(card.dataset.index)] - view / 2;
      scrollToY(start + Math.min(travel, Math.max(0, to)), true);
    };

    // A click on a column to the left of the one being read brings the previous one, a click on a
    // column to its right the next. Each column is the one being read when the row has slid by its
    // share of the travel. Buttons and links keep their own click.
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!travel || el.closest('a, button')) return;
      const card = el.closest<HTMLElement>('[data-index]');
      if (!card) return;
      const i = Number(card.dataset.index);
      if (i === index) return;
      const to = index + (i < index ? -1 : 1);
      scrollToY(start + (travel * (centres[to] - centres[0])) / (centres[last] - centres[0]));
    };

    // Content above the section may have changed height since the last visit, so its position is
    // read again each time it comes into view.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && travel) place();
    });
    io.observe(w);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });

    measure();
    // The fit check depends on the text's height, so it is made again once the web fonts are in.
    let live = true;
    document.fonts.ready.then(() => live && measure());
    window.addEventListener('resize', measure);
    reduce.addEventListener('change', measure);
    t.addEventListener('focusin', onFocus);
    t.addEventListener('click', onClick);
    return () => {
      live = false;
      io.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(ringFrame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', measure);
      reduce.removeEventListener('change', measure);
      t.removeEventListener('focusin', onFocus);
      t.removeEventListener('click', onClick);
      unpin();
    };
  }, []);

  return (
    <section id="help" aria-labelledby="help-title" className="band">
      <div ref={wrap} className="group/reel">
        {/* One pane holds the bar, the head and the stage, and they let go together. It sticks above
            the top of the window (--pane-top is negative) with the bar sticky inside it, so the title
            and intro slide up under the bar while the bar and the stage stay in view. */}
        <div className="relative bg-bg group-data-pin/reel:sticky group-data-pin/reel:top-(--pane-top)">
          {/* The head is Band.tsx's, in three pieces: the top padding, the name in a bar of its own,
              then the title and intro. */}
          <div aria-hidden="true" className="h-[calc(clamp(28px,3vw,48px)-1rem)]" />
          <div
            data-reveal
            className="pad relative z-3 flex h-14 items-center border-b border-transparent bg-bg transition-[top,border-color] duration-300 ease-snap group-data-pin/reel:sticky group-data-pin/reel:top-(--header-h) group-data-stuck/reel:border-line"
          >
            <p className={sectionLabel}>{copy.help.label}</p>
            {/* which card is being read, shown once the bar is stuck */}
            <span
              aria-hidden="true"
              className="ml-auto font-mono text-[13px] text-muted tabular-nums opacity-0 transition-opacity duration-300 group-data-stuck/reel:opacity-100"
            >
              <span className="font-semibold text-accent">{two(active + 1)}</span> / {two(routes.length)}
            </span>
          </div>
          {/* No description beside the title: copy.help.intro is kept in resume.ts, unrendered. */}
          <header className="pad relative border-b border-line pt-1 pb-[clamp(20px,2.2vw,36px)]">
            <PixelCorner at="head" look="cluster" />
            <InkTitle id="help-title" title={copy.help.title} className={sectionTitle} />
          </header>

          {/* The stage: the rest of the window under the bar. @container: the columns are sized from
              its width (cqw). It clips sideways only, and sits above the bar (z-4), so the marks at
              the top of the dividing lines show whole on the rule over them. */}
          <div className="@container relative group-data-pin/reel:z-4 group-data-pin/reel:h-[calc(100svh-3.5rem)] group-data-pin/reel:overflow-x-clip">
            <div
              ref={track}
              className="group-data-pin/reel:flex group-data-pin/reel:h-full group-data-pin/reel:w-max group-data-pin/reel:will-change-transform"
            >
              <ul className="m-0 flex list-none snap-x snap-mandatory overflow-x-auto p-0 group-data-pin/reel:h-full group-data-pin/reel:snap-none group-data-pin/reel:overflow-visible">
                {routes.map((r, i) => {
                  return (
                    <li
                      key={r.title}
                      data-index={i}
                      data-active={i === active ? '' : undefined}
                      className={`group/card relative flex w-[84cqw] shrink-0 snap-start border-line bg-bg transition-colors duration-300 md:w-[46cqw] lg:w-[31cqw] tall:group-data-pin/reel:w-[clamp(20rem,33cqw,33rem)] short:group-data-pin/reel:w-[clamp(36rem,52cqw,47rem)] group-data-pin/reel:not-data-active:cursor-pointer ${i ? 'border-l' : ''} ${redCard}`}
                    >
                      {/* the marks at the top and foot of the line on this column's left; the foot is the
                          next section's top rule */}
                      {i ? (
                        <>
                          <span aria-hidden="true" className="reg -top-1.5 -left-1.5 hidden group-data-pin/reel:block" />
                          <span aria-hidden="true" className="reg -bottom-1.5 -left-1.5 hidden group-data-pin/reel:block" />
                        </>
                      ) : null}
                      <div className={`relative w-full bg-bg transition-colors duration-300 ${onRed}`}>
                        {/* a few of the site's pixel squares in the empty corner at the foot, on the
                            face and on the back alike: red, and white on the red column */}
                        <PixelCorner className="hidden opacity-70 group-data-pin/reel:block" />
                        {/* The face of the column. It keeps its place while the timeline is showing.
                            Upright, it runs from the number at the top down to the buttons at the
                            foot. In a short window (short:) it is two columns, the service on the
                            left and who it suits on the right, with the buttons across the foot.
                            Nothing inside the card is ruled off: space alone separates the parts. */}
                        <div
                          data-face
                          className={`flex h-full flex-col gap-4 p-5 sm:p-7 group-data-pin/reel:px-[max(1.25rem,var(--pad))] group-data-pin/reel:pt-9 group-data-pin/reel:pb-26 short:group-data-pin/reel:grid short:group-data-pin/reel:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] short:group-data-pin/reel:grid-rows-[auto_auto_1fr_auto] short:group-data-pin/reel:gap-x-10 [@media(max-height:820px)]:group-data-pin/reel:gap-y-3 [@media(max-height:820px)]:group-data-pin/reel:pt-6 [@media(max-height:820px)]:group-data-pin/reel:pb-24 ${open === i ? 'invisible' : ''}`}
                        >
                          <span aria-hidden="true" data-drift className={`${drift} ${numberCls} short:group-data-pin/reel:col-start-1`}>
                            {two(i + 1)}
                          </span>
                          <h3
                            data-drift
                            className={`${drift} ${titleCls} short:group-data-pin/reel:col-start-1`}
                          >
                            {r.title}
                          </h3>
                          <p data-drift className={`${drift} -mt-1 text-sm text-muted roomy:group-data-pin/reel:mt-0 roomy:group-data-pin/reel:text-lg short:group-data-pin/reel:col-start-1 [@media(max-height:820px)]:group-data-pin/reel:text-[15px]`}>
                            {r.sub}
                          </p>
                          {/* Who it suits, each with its own icon. (The "Done before" line that followed is
                              off the card; its text is still in content/resume.ts as `proof`.) */}
                          <div
                            data-drift
                            className={`${drift} grid content-start gap-4 pt-2 text-base text-muted tall:group-data-pin/reel:mt-auto roomy:group-data-pin/reel:gap-5 roomy:group-data-pin/reel:text-base short:group-data-pin/reel:col-start-2 short:group-data-pin/reel:row-span-3 short:group-data-pin/reel:row-start-1 short:group-data-pin/reel:pt-0 [@media(max-height:820px)]:group-data-pin/reel:gap-3 [@media(max-height:820px)]:group-data-pin/reel:text-[14px]`}
                          >
                            <div>
                              <p className="font-bold text-ink">{copy.help.goodFor}</p>
                              <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0">
                                {r.goodFor.map((g) => (
                                  <li key={g.label} className="flex items-center gap-1.5">
                                    <Icon name={g.icon} className="size-[18px] shrink-0 text-accent" />
                                    {g.label}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          {/* The same two actions on every card: "Know more" turns the card over to
                              how the project goes, and the speech bubble asks for a quote (it goes to the
                              contact section at the foot of the page). On the red card the buttons take
                              the red surface's fixed colours, since the colour tokens there are inverted. */}
                          <div data-drift data-more={i} className={`${drift} mt-auto flex items-center gap-2 pt-2 tall:group-data-pin/reel:mt-0 short:group-data-pin/reel:col-span-2`}>
                            <Button size="sm" tone={i === active ? 'onRed' : 'default'} onClick={() => { setOpen(i); record('service_view', { service: r.title }); }} className="h-10!">
                              {copy.help.more}
                            </Button>
                            <Button
                              href="/#contact"
                              size="sm"
                              lead="message"
                              variant="outline"
                              tone={i === active ? 'onRed' : 'default'}
                              title={r.ask}
                              className="size-10! px-0!"
                            />
                          </div>
                        </div>

                        {/* The back of the column, in the face's place: the same number and heading
                            style as the face, then how a project of this kind goes, step by step,
                            and somewhere to see one. */}
                        {open === i ? (
                          <div
                            data-details={i}
                            className="absolute inset-0 flex animate-row-in flex-col gap-4 overflow-y-auto p-5 sm:p-7 [@media(max-height:820px)]:group-data-pin/reel:gap-y-3 group-data-pin/reel:px-[max(1.25rem,var(--pad))] group-data-pin/reel:pt-9 group-data-pin/reel:pb-26 [@media(max-height:820px)]:group-data-pin/reel:pt-6 [@media(max-height:820px)]:group-data-pin/reel:pb-24"
                          >
                            <span aria-hidden="true" className={numberCls}>
                              {two(i + 1)}
                            </span>
                            <h4 className={backTitleCls}>{copy.help.flowTitle}</h4>
                            <div className="pt-1">
                              <ServiceFlow steps={r.flow} />
                            </div>
                            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                              <Button size="sm" variant="outline" lead="arrow-left" tone={i === active ? 'onRed' : 'default'} onClick={() => setOpen(null)} className="h-10!">
                                {copy.help.back}
                              </Button>
                              <Link href={r.example.href} className="py-2 text-[14px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">
                                {r.example.label}
                              </Link>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* How far along the row is: a red ring that fills as the cards slide. It rests in this
                corner, follows the mouse while the pointer is over the held stage, turns white over
                the red card, and fades out once the row has finished. */}
            <div
              ref={ring}
              aria-hidden="true"
              className="pointer-events-none absolute right-(--pad) bottom-2.5 z-4 hidden size-16 text-accent opacity-0 transition-[opacity,color] duration-300 will-change-transform group-data-pin/reel:block group-data-ring/reel:opacity-100 data-on-red:text-on-red"
            >
              <svg viewBox="0 0 64 64" className="size-full -rotate-90" fill="none">
                <circle cx="32" cy="32" r="30.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
                <circle data-arc cx="32" cy="32" r="30.5" stroke="currentColor" strokeWidth="2.5" pathLength={100} strokeDasharray="100" strokeDashoffset="100" />
              </svg>
            </div>
          </div>
        </div>
        {/* the scroll distance for which the stage is held: the row's slide, then its rest */}
        <div aria-hidden="true" className="hidden h-[calc(var(--travel)+var(--hold))] group-data-pin/reel:block" />
      </div>
    </section>
  );
}
