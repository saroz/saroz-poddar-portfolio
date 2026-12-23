'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { InkTitle, sectionLabel } from '@/components/SectionHead';
import { copy as text } from '@/content/resume';
import {
  areaNodes,
  drifters,
  outerRings,
  outerWords,
  projectNodes,
  rad,
  roleNodes,
  rolesBySkill,
  round,
  type GraphNode,
} from './career-graph-data';
import './career-graph.css';

// My roles and skills as an orrery (after the "agentive by design" section on gravity-design.de). Every role orbits on its own ring, oldest in the middle; small drifters orbit between
// them; a web of lines forms between whatever is close, the pointer included. Picking a role swings
// the whole system round to bring it to a fixed spot, its skills open out as satellites, and a dot
// flies to the card, which regrows from it.
//
// How it runs: React renders the elements once per selection. One requestAnimationFrame loop then
// moves them by writing SVG attributes directly (no React state per frame). GSAP only tweens plain
// numbers on the `sim` object; the loop reads them. The loop runs only while the stage is on screen.
//
// The SVG is decoration plus mouse targets; the buttons beside it are the keyboard-reachable controls.

type Mode = 'roles' | 'areas' | 'projects';

const modes: { id: Mode; label: string }[] = (['roles', 'areas', 'projects'] as const).map((id) => ({ id, label: text.graph.modes[id] }));
const sets: Record<Mode, GraphNode[]> = { roles: roleNodes, areas: areaNodes, projects: projectNodes };
const nodesFor = (mode: Mode) => sets[mode];

const count = (n: number) => text.graph.numbers[n] ?? String(n);
// The heading, the line under it and the button group's name, per arrangement.
const copy: Record<Mode, { lead: string; rest: string; hint: string; choose: string }> = {
  roles: {
    ...text.graph.roles,
    hint: text.graph.roles.hint(count(roleNodes.length), roleNodes[0].badge?.slice(-2) ?? ''),
  },
  areas: {
    ...text.graph.areas,
    lead: text.graph.areas.lead(count(areaNodes.length)),
  },
  projects: {
    ...text.graph.projects,
    lead: text.graph.projects.lead(count(projectNodes.length)),
  },
};

const TAU = Math.PI * 2;
const SAT_RING = 125; // how far a skill sits from its role
const REACH = 330; // two bodies closer than this get a line between them
// Where the picked node comes to rest: lower left on wide screens (clear of the heading and the
// card), straight up on narrow ones (the graph sits above the text there).
const FOCUS_WIDE = rad(135);
const FOCUS_NARROW = rad(-90);
// Most bodies the line web ever joins: eight roles, six drifters, the centre and the pointer.
const WEB_POINTS = 16;

/** Wrap an angle into -π…π so a swing always takes the short way round. */
const shortWay = (a: number) => a - TAU * Math.round(a / TAU);

type Sim = {
  /** Orbit speed multiplier. 1 is cruising speed. */
  tempo: number;
  /** Where the picked node should rest. */
  focus: number;
  /** How far the picked node still is from its resting spot; tweened to 0 on every pick. */
  err: number;
  active: number;
  /** Per node: angle on its ring, and drawn scale (0 before the entrance). */
  ang: number[];
  body: { s: number }[];
  drift: number[];
  outer: number;
  satSpin: number;
  /** Per skill satellite: distance from its role and opacity. */
  sats: { r: number; o: number }[];
  pointer: { x: number; y: number; on: boolean };
};

// The longest heading of the three arrangements, so the scroll-ink covers whichever one is showing.
const titleLength = Math.max(...Object.values(copy).map((c) => c.lead.length + c.rest.length + 1));

export function CareerGraph() {
  const [mode, setMode] = useState<Mode>('roles');
  const [activeId, setActiveId] = useState(roleNodes[roleNodes.length - 1].id);
  // The card shows `shown`, which follows the picked node a moment later (once the card has closed).
  const [shown, setShown] = useState<GraphNode>(roleNodes[roleNodes.length - 1]);

  const nodes = nodesFor(mode);
  const activeIdx = Math.max(0, nodes.findIndex((n) => n.id === activeId));
  const active = nodes[activeIdx];

  // Other jobs that used one of the picked job's skills; they get a dotted halo in the graph.
  const linked = new Set<string>();
  for (const skill of active.skills) {
    for (const role of rolesBySkill.get(skill) ?? []) {
      if (role.id !== active.id) linked.add(role.id);
    }
  }
  // Dotted lines from a skill to the other roles that used it (roles arrangement only).
  const shared =
    mode === 'roles'
      ? active.skills.flatMap((skill, j) =>
          (rolesBySkill.get(skill) ?? [])
            .filter((r) => r.id !== active.id)
            .map((r) => ({ sat: j, node: nodes.findIndex((n) => n.id === r.id) })),
        )
      : [];

  // The red box behind the active tab: measured from the button, so it can slide between them.
  const tabEls = useRef<Partial<Record<Mode, HTMLButtonElement | null>>>({});
  const [tabBox, setTabBox] = useState<{ x: number; w: number } | null>(null);
  useEffect(() => {
    const place = () => {
      const el = tabEls.current[mode];
      if (el) setTabBox({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [mode]);

  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const web = useRef<SVGGElement>(null);
  const thread = useRef<SVGPolylineElement>(null);
  const outerText = useRef<SVGGElement>(null);
  const nodeEls = useRef<(SVGGElement | null)[]>([]);
  const ringEls = useRef<(SVGCircleElement | null)[]>([]);
  const dateEls = useRef<(SVGGElement | null)[]>([]);
  const driftEls = useRef<(SVGCircleElement | null)[]>([]);
  const satEls = useRef<(SVGGElement | null)[]>([]);
  const satTextEls = useRef<(SVGTextElement | null)[]>([]);
  const satLineEls = useRef<(SVGLineElement | null)[]>([]);
  const sharedEls = useRef<(SVGLineElement | null)[]>([]);

  // What the frame loop reads. Kept in refs so the loop never needs to be re-created.
  const live = useRef({ nodes, shared, skills: active.skills.length });
  live.current = { nodes, shared, skills: active.skills.length };
  const still = useRef(false); // prefers-reduced-motion
  /** Draws one frame. With reduced motion the loop does not run, so each change asks for a frame. */
  const redraw = useRef<(() => void) | null>(null);
  const entered = useRef(false);
  /** Set after every render: the pings, halos and dashed links the loop moves may have been replaced. */
  const fxStale = useRef(true);
  useEffect(() => {
    fxStale.current = true;
  });
  /** Until this time the loop draws every frame; after it, every other one (see the frame loop). */
  const rush = useRef(0);
  const hurry = (ms: number) => {
    rush.current = performance.now() + ms;
  };
  const sim = useRef<Sim>({
    tempo: 1,
    focus: FOCUS_WIDE,
    err: 0,
    active: activeIdx,
    ang: nodes.map((n) => n.angle),
    body: nodes.map(() => ({ s: 1 })),
    drift: drifters.map((d) => d.angle),
    outer: 0,
    satSpin: 0,
    sats: active.skills.map(() => ({ r: SAT_RING, o: 1 })),
    pointer: { x: 0, y: 0, on: false },
  });

  // ---- the frame loop -------------------------------------------------------------------------
  useEffect(() => {
    const el = stage.current;
    const webEl = web.current;
    if (!el || !webEl) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia('(min-width: 1024px)');
    const s = sim.current;
    still.current = reduce.matches;
    s.focus = wide.matches ? FOCUS_WIDE : FOCUS_NARROW;
    const onWide = () => {
      s.focus = wide.matches ? FOCUS_WIDE : FOCUS_NARROW;
      if (still.current) redraw.current?.();
    };
    wide.addEventListener('change', onWide);

    // One line per pair of bodies, made once and reused.
    const lines: { el: SVGLineElement; shown: boolean }[] = [];
    for (let i = 0; i < (WEB_POINTS * (WEB_POINTS - 1)) / 2; i++) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('opacity', '0');
      webEl.appendChild(line);
      lines.push({ el: line, shown: false });
    }
    // the web's points first, then the skill satellites parked after them
    const px = new Array<number>(WEB_POINTS + 16).fill(0);
    const py = new Array<number>(WEB_POINTS + 16).fill(0);

    let pulses: SVGElement[] = [];
    let halos: SVGElement[] = [];
    let dashed: SVGElement[] = [];

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { nodes: list, shared: links, skills } = live.current;
      const tempo = still.current ? 0 : s.tempo;

      for (let i = 0; i < list.length; i++) s.ang[i] += (TAU / list[i].period) * tempo * dt;
      // The picked node is held at the focus angle: the whole system turns by `spin` to keep it there,
      // so everything else keeps orbiting relative to it.
      const spin = s.focus - s.ang[s.active] - s.err;

      let n = 0;
      for (let i = 0; i < list.length; i++) {
        const a = s.ang[i] + spin;
        const x = list[i].ring * Math.cos(a);
        const y = list[i].ring * Math.sin(a);
        px[n] = x;
        py[n++] = y;
        nodeEls.current[i]?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s.body[i]?.s ?? 1).toFixed(3)})`);
        dateEls.current[i]?.setAttribute('transform', `rotate(${((a * 180) / Math.PI).toFixed(2)})`);
      }
      const bodies = n;

      // the thread: centre → first role → … → latest role (areas: spokes out of the centre)
      if (thread.current) {
        let pts = '0,0';
        for (let i = 0; i < bodies; i++) {
          pts += ` ${px[i].toFixed(1)},${py[i].toFixed(1)}`;
          if (list[i].icon) pts += ' 0,0';
        }
        thread.current.setAttribute('points', pts);
      }

      for (let k = 0; k < drifters.length; k++) {
        s.drift[k] += (TAU / drifters[k].period) * tempo * dt;
        const a = s.drift[k] + spin;
        const x = drifters[k].ring * Math.cos(a);
        const y = drifters[k].ring * Math.sin(a);
        px[n] = x;
        py[n++] = y;
        const c = driftEls.current[k];
        if (c) {
          c.setAttribute('cx', x.toFixed(1));
          c.setAttribute('cy', y.toFixed(1));
        }
      }
      px[n] = 0;
      py[n++] = 0;
      if (s.pointer.on) {
        px[n] = s.pointer.x;
        py[n++] = s.pointer.y;
      }

      s.outer -= (TAU / 170) * tempo * dt;
      outerText.current?.setAttribute('transform', `rotate(${(((s.outer + spin) * 180) / Math.PI).toFixed(2)})`);

      // The picked node's skills; names stay upright and on the outer side. On the outer rings they
      // circle the node. On the inner rings there is no room towards the centre, so they fan out on
      // the far side and sway.
      s.satSpin += (TAU / 80) * tempo * dt;
      const ax = px[s.active];
      const ay = py[s.active];
      const circling = list[s.active].ring >= 260;
      const outward = s.ang[s.active] + spin;
      const fan = Math.min(rad(230), skills * rad(46));
      for (let j = 0; j < skills; j++) {
        const sat = s.sats[j];
        const g = satEls.current[j];
        if (!sat || !g) continue;
        const th = circling
          ? s.satSpin + (j * TAU) / skills
          : outward + (skills === 1 ? 0 : (j / (skills - 1) - 0.5) * fan) + 0.09 * Math.sin(s.satSpin * 4);
        const cos = Math.cos(th);
        const sin = Math.sin(th);
        const x = ax + sat.r * cos;
        const y = ay + sat.r * sin;
        px[WEB_POINTS + j] = x;
        py[WEB_POINTS + j] = y;
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        g.setAttribute('opacity', sat.o.toFixed(3));
        const text = satTextEls.current[j];
        if (text) {
          text.setAttribute('x', (20 * cos).toFixed(1));
          text.setAttribute('y', (26 * sin + 7).toFixed(1));
          text.setAttribute('text-anchor', cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle');
        }
        const line = satLineEls.current[j];
        if (line) {
          line.setAttribute('x1', ax.toFixed(1));
          line.setAttribute('y1', ay.toFixed(1));
          line.setAttribute('x2', x.toFixed(1));
          line.setAttribute('y2', y.toFixed(1));
          line.setAttribute('opacity', (sat.o * 0.5).toFixed(3));
        }
      }
      for (let m = 0; m < links.length; m++) {
        const line = sharedEls.current[m];
        const sat = s.sats[links[m].sat];
        if (!line || !sat) continue;
        line.setAttribute('x1', px[WEB_POINTS + links[m].sat].toFixed(1));
        line.setAttribute('y1', py[WEB_POINTS + links[m].sat].toFixed(1));
        line.setAttribute('x2', px[links[m].node].toFixed(1));
        line.setAttribute('y2', py[links[m].node].toFixed(1));
        line.setAttribute('opacity', sat.o.toFixed(3));
      }

      // The pings, the halos round linked roles and the marching dashes (see career-graph.css for why
      // these are not CSS animations). With reduced motion they stay as drawn: no ping, still dashes.
      if (!still.current) {
        if (fxStale.current) {
          fxStale.current = false;
          const all = (selector: string) => [...(svgEl.current?.querySelectorAll<SVGElement>(selector) ?? [])];
          pulses = all('.lab-pulse');
          halos = all('.lab-halo');
          dashed = all('.lab-shared');
        }
        const ping = 1 - (1 - ((now / 2600) % 1)) ** 4; // 2.6s, fast out then slow
        for (const el of pulses) {
          el.setAttribute('transform', `scale(${(1 + 1.4 * ping).toFixed(3)})`);
          el.style.opacity = (0.7 * (1 - ping)).toFixed(3);
        }
        const turn = `rotate(${(((now / 14000) % 1) * 360).toFixed(1)})`;
        for (const el of halos) el.setAttribute('transform', turn);
        const march = (-((now / 1200) % 1) * 10).toFixed(2);
        for (const el of dashed) el.style.strokeDashoffset = march;
      }

      // the web: a line between any two bodies within reach, fainter the further apart they are
      let l = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++, l++) {
          const d = Math.hypot(px[i] - px[j], py[i] - py[j]);
          const line = lines[l];
          if (d < REACH && !still.current) {
            line.el.setAttribute('x1', px[i].toFixed(1));
            line.el.setAttribute('y1', py[i].toFixed(1));
            line.el.setAttribute('x2', px[j].toFixed(1));
            line.el.setAttribute('y2', py[j].toFixed(1));
            line.el.setAttribute('opacity', ((1 - d / REACH) * 0.42).toFixed(3));
            line.shown = true;
          } else if (line.shown) {
            line.el.setAttribute('opacity', '0');
            line.shown = false;
          }
        }
      }
      for (; l < lines.length; l++) {
        if (lines[l].shown) {
          lines[l].el.setAttribute('opacity', '0');
          lines[l].shown = false;
        }
      }

      // Reduced motion: nothing moves on its own, so one frame per change is enough.
      if (still.current) raf = 0;
      // The orbits drift well under a pixel per frame, so while nothing quick is happening (a pick, an
      // entrance, the pointer in the web) the loop sits out a frame between draws. The browser then
      // renders half as often while the graph is on screen, and the drift looks the same.
      else if (now > rush.current && !s.pointer.on) wait = window.setTimeout(() => (raf = requestAnimationFrame(frame)), 16);
      else raf = requestAnimationFrame(frame);
    };

    // Run only while the stage is on screen and the tab is visible.
    let raf = 0;
    let wait = 0;
    let onScreen = false;
    const run = () => {
      cancelAnimationFrame(raf);
      clearTimeout(wait);
      if (onScreen && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        run();
        // Entrance, once: rings ripple out, nodes pop in from the middle, and the system spins down from fast.
        if (entry.isIntersecting && !entered.current) {
          entered.current = true;
          if (still.current) return;
          hurry(3500);
          gsap.from(ringEls.current.filter(Boolean), { attr: { r: 0 }, duration: 1.5, ease: 'expo.out', stagger: 0.07 });
          gsap.to(s.body, { s: 1, duration: 0.9, ease: 'back.out(1.8)', stagger: 0.1, delay: 0.25 });
          gsap.fromTo(s, { tempo: 9 }, { tempo: 1, duration: 3, ease: 'power3.out' });
          s.sats.forEach((sat, j) => gsap.to(sat, { r: SAT_RING, o: 1, duration: 0.9, ease: 'back.out(1.6)', delay: 1.3 + j * 0.07 }));
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', run);
    redraw.current = run;

    // Hide everything until the entrance (only with JS and motion allowed; otherwise it is simply drawn).
    if (!still.current) {
      s.body.forEach((b) => (b.s = 0));
      s.sats.forEach((sat) => Object.assign(sat, { r: 0, o: 0 }));
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(wait);
      redraw.current = null;
      io.disconnect();
      document.removeEventListener('visibilitychange', run);
      wide.removeEventListener('change', onWide);
      gsap.killTweensOf([s, ...s.body, ...s.sats]);
      lines.forEach((line) => line.el.remove());
      // React strict mode mounts twice in development: leave things drawn and ready to enter again.
      entered.current = false;
      s.tempo = 1;
      s.body.forEach((b) => (b.s = 1));
    };
  }, []);

  // Reduced motion: the elements for a new pick are in the page now, so place them.
  useEffect(() => {
    if (still.current) redraw.current?.();
  }, [mode, activeId]);

  // ---- picking ---------------------------------------------------------------------------------

  /** Open a new set of skill satellites around the picked node. */
  const bloom = (count: number, delay: number) => {
    const s = sim.current;
    gsap.killTweensOf(s.sats);
    const show = still.current || !entered.current;
    s.sats = Array.from({ length: count }, () => (show ? { r: SAT_RING, o: 1 } : { r: 0, o: 0 }));
    if (show) return;
    s.sats.forEach((sat, j) => gsap.to(sat, { r: SAT_RING, o: 1, duration: 0.85, ease: 'back.out(1.7)', delay: delay + j * 0.06 }));
  };

  /** A dot leaves the node, the card closes, the dot lands, and the card regrows from it with the new text. */
  const swapCard = (node: GraphNode, from: Element | null | undefined) => {
    const c = card.current;
    const d = dot.current;
    if (still.current || !c || !d || !from) {
      setShown(node);
      return;
    }
    const a = from.getBoundingClientRect();
    const b = c.getBoundingClientRect();
    const at = '40px 40px';
    const full = `circle(${Math.ceil(Math.hypot(b.width, b.height) * 1.05)}px at ${at})`;
    gsap.killTweensOf([c, d]);
    gsap
      .timeline()
      .set(d, { x: a.left + a.width / 2, y: a.top + a.height / 2, scale: 1, opacity: 1 })
      .fromTo(c, { clipPath: full }, { clipPath: `circle(0px at ${at})`, duration: 0.35, ease: 'power2.in' }, 0)
      .to(d, { x: b.left + 40, y: b.top + 40, duration: 0.6, ease: 'power3.inOut' }, 0)
      .call(() => setShown(node), undefined, 0.36)
      .to(d, { scale: 4, opacity: 0, duration: 0.4, ease: 'power2.out' }, 0.6)
      .to(c, { clipPath: full, duration: 1.1, ease: 'power2.inOut' }, 0.55)
      .set(c, { clearProps: 'clipPath' });
  };

  const pick = (id: string) => {
    const idx = nodes.findIndex((n) => n.id === id);
    if (idx < 0 || id === activeId) return;
    const s = sim.current;
    // Start the swing from where the picture is now, so nothing jumps.
    const spin = s.focus - s.ang[s.active] - s.err;
    s.err = still.current ? 0 : shortWay(s.focus - s.ang[idx] - spin);
    s.active = idx;
    hurry(2200);
    gsap.to(s, { err: 0, duration: 1.4, ease: 'power3.inOut', overwrite: 'auto' });
    bloom(nodes[idx].skills.length, 0.5);
    setActiveId(id);
    swapCard(nodes[idx], nodeEls.current[idx]);
  };

  const switchMode = (next: Mode, id?: string) => {
    if (next === mode) {
      if (id) pick(id);
      return;
    }
    const list = nodesFor(next);
    const idx = id ? Math.max(0, list.findIndex((n) => n.id === id)) : next === 'roles' ? list.length - 1 : 0;
    const s = sim.current;
    gsap.killTweensOf([s, ...s.body]);
    Object.assign(s, {
      active: idx,
      err: 0,
      ang: list.map((n) => n.angle),
      body: list.map(() => ({ s: still.current ? 1 : 0 })),
    });
    hurry(3000);
    if (!still.current) {
      gsap.to(s.body, { s: 1, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.08 });
      gsap.fromTo(s, { tempo: 5 }, { tempo: 1, duration: 2.2, ease: 'power3.out' });
    }
    bloom(list[idx].skills.length, 0.7);
    setMode(next);
    setActiveId(list[idx].id);
    swapCard(list[idx], card.current);
  };

  const hover = (i: number, on: boolean) => {
    if (still.current) return;
    const b = sim.current.body[i];
    hurry(500);
    if (b) gsap.to(b, { s: on ? 1.18 : 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  // The pointer joins the line web. The drawing's box is read on enter and on scroll, never per move.
  const box = useRef<DOMRect | null>(null);
  const svgEl = useRef<SVGSVGElement>(null);
  const measure = () => {
    box.current = svgEl.current?.getBoundingClientRect() ?? null;
  };
  useEffect(() => {
    const onScroll = () => {
      if (sim.current.pointer.on) measure();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Links elsewhere on the page choose the arrangement: "#stack" shows skill areas, "#experience" roles.
  // Next's <Link> changes the hash with pushState, which fires no hashchange, so this listens for the click.
  const arrange = useRef(switchMode);
  arrange.current = switchMode;
  useEffect(() => {
    const byHash = (hash: string) => {
      if (hash === '#stack') arrange.current('areas');
      else if (hash === '#experience') arrange.current('roles');
    };
    byHash(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href*="#"]');
      if (link) byHash(new URL((link as HTMLAnchorElement).href).hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Positions for the server render and for anyone without JavaScript: the picked node at its focus.
  const spin0 = FOCUS_WIDE - active.angle;
  const at = (ring: number, angle: number) => ({ x: round(ring * Math.cos(angle + spin0)), y: round(ring * Math.sin(angle + spin0)) });
  const home = at(active.ring, active.angle);
  const outer = outerRings[0];

  return (
    <section id="experience" aria-labelledby="graph-title" className="relative border-t border-line">
      {/* Old links to the stack section land here and switch the graph to skill areas (see the effect above). */}
      <span id="stack" className="absolute top-0" />
      {/* Sticky section header: the section's name on the red rule and the arrangement tabs. It stays
          at the top of the window while this section is on screen. */}
      <div data-reveal className="pad sticky top-(--header-h) z-20 flex h-14 transition-[top] duration-300 ease-snap motion-reduce:transition-none items-center justify-between gap-4 border-b border-line bg-bg">
        <p className={`${sectionLabel} m-0 max-[480px]:sr-only`}>{text.graph.label}</p>
        <div role="group" aria-label={text.graph.arrange} className="relative ml-auto flex gap-1 rounded-[6px] bg-subtle p-1">
          {/* the red box slides to whichever tab is active */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-[4px] bg-red-hi transition-[translate,width] duration-450 ease-snap motion-reduce:transition-none"
            style={tabBox ? { translate: `${tabBox.x}px 0`, width: tabBox.w } : { opacity: 0 }}
          />
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              ref={(el) => {
                tabEls.current[m.id] = el;
              }}
              aria-pressed={mode === m.id}
              onClick={() => switchMode(m.id)}
              data-pinch=""
              // until the box is measured (or without JS) the active tab carries the red itself
              className={`relative h-8 cursor-pointer rounded-[4px] border border-transparent px-3.5 text-[13px] font-semibold text-muted transition-colors hover:border-line-strong hover:text-ink aria-pressed:border-transparent aria-pressed:text-on-red ${tabBox ? '' : 'aria-pressed:bg-red-hi'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={stage}
        onPointerEnter={measure}
        onPointerMove={(e) => {
          const b = box.current;
          if (!b || e.pointerType !== 'mouse') return;
          const p = sim.current.pointer;
          p.x = ((e.clientX - b.left) / b.width - 0.5) * 1200;
          p.y = ((e.clientY - b.top) / b.height - 0.5) * 1200;
          p.on = true;
        }}
        onPointerLeave={() => {
          sim.current.pointer.on = false;
        }}
        className="relative overflow-hidden lg:flex lg:min-h-[max(680px,calc(100svh-3.75rem))] lg:items-center"
      >
        <div className="pointer-events-none relative left-1/2 aspect-square w-[122vw] -translate-x-1/2 lg:absolute lg:top-1/2 lg:left-[38%] lg:w-[max(760px,calc(100svh-3.5rem))] lg:-translate-y-1/2">
          <svg ref={svgEl} viewBox="-600 -600 1200 1200" aria-hidden="true" className="lab-graph block size-full overflow-visible select-none">
            {outerRings.map((r) => (
              <circle key={r} r={r} className="lab-ring" opacity={0.6} />
            ))}
            {(mode === 'roles' ? nodes : [nodes[0]]).map((n, i) => (
              <circle
                key={`${mode}-${n.ring}`}
                ref={(el) => {
                  ringEls.current[i] = el;
                }}
                r={n.ring}
                className="lab-ring"
                data-on={mode === 'roles' && n.id === active.id ? '' : undefined}
              />
            ))}

            {/* the other way of cutting the same career, set round the first outer ring */}
            <g ref={outerText}>
              <path id="ring-outer" d={`M ${outer} 0 A ${outer} ${outer} 0 1 1 ${-outer} 0 A ${outer} ${outer} 0 1 1 ${outer} 0`} fill="none" />
              <text className="lab-ring-label" dy={-10} fontSize={17} fontWeight={600} letterSpacing="0.06em" fill="var(--faint)">
                <textPath href="#ring-outer">{outerWords[mode].map((w) => `${w}  ·  `).join('')}</textPath>
              </text>
            </g>

            {/* dates set along each role's ring, starting just past its node and turning with it */}
            {mode === 'roles'
              ? nodes.map((n, i) => {
                  const a0 = 62 / n.ring;
                  const a1 = a0 + Math.PI * 1.5;
                  const p = (a: number) => `${round(n.ring * Math.cos(a))} ${round(n.ring * Math.sin(a))}`;
                  return (
                    <g
                      key={n.id}
                      ref={(el) => {
                        dateEls.current[i] = el;
                      }}
                      transform={`rotate(${round(((n.angle + spin0) * 180) / Math.PI)})`}
                    >
                      <path id={`ring-${n.id}`} d={`M ${p(a0)} A ${n.ring} ${n.ring} 0 1 1 ${p(a1)}`} fill="none" />
                      <text className="lab-ring-label" dy={-9} fontSize={16} fontWeight={600} letterSpacing="0.05em" fill={n.id === active.id ? 'var(--ink)' : 'var(--faint)'}>
                        <textPath href={`#ring-${n.id}`}>{n.ringLabel}</textPath>
                      </text>
                    </g>
                  );
                })
              : null}

            <g ref={web} className="lab-web" />
            <polyline
              ref={thread}
              className="lab-thread"
              points={[
                '0,0',
                ...nodes.flatMap((n) => {
                  const p = at(n.ring, n.angle);
                  return n.icon ? [`${p.x},${p.y}`, '0,0'] : [`${p.x},${p.y}`];
                }),
              ].join(' ')}
            />

            {drifters.map((d, k) => {
              const p = at(d.ring, d.angle);
              return (
                <circle
                  key={d.ring}
                  ref={(el) => {
                    driftEls.current[k] = el;
                  }}
                  cx={p.x}
                  cy={p.y}
                  r={d.r}
                  fill="var(--ink)"
                  opacity={0.32}
                />
              );
            })}
            <circle r={15} fill="var(--accent)" />
            <circle r={15} className="lab-pulse" />

            {/* links for the picked node's skills; re-made on every pick */}
            <g key={`links-${mode}-${active.id}`}>
              {shared.map((link, m) => (
                <line
                  key={`${link.sat}-${link.node}`}
                  ref={(el) => {
                    sharedEls.current[m] = el;
                  }}
                  className="lab-shared"
                  opacity={0}
                />
              ))}
              {active.skills.map((name, j) => {
                const th = (j * TAU) / active.skills.length;
                return (
                  <line
                    key={name}
                    ref={(el) => {
                      satLineEls.current[j] = el;
                    }}
                    className="lab-sat-line"
                    x1={home.x}
                    y1={home.y}
                    x2={round(home.x + SAT_RING * Math.cos(th))}
                    y2={round(home.y + SAT_RING * Math.sin(th))}
                    opacity={0.5}
                  />
                );
              })}
            </g>

            {nodes.map((n, i) => {
              const on = n.id === active.id;
              const p = at(n.ring, n.angle);
              return (
                <g
                  key={`${mode}-${n.id}`}
                  ref={(el) => {
                    nodeEls.current[i] = el;
                  }}
                  transform={`translate(${p.x} ${p.y}) scale(1)`}
                  onClick={() => pick(n.id)}
                  onPointerEnter={() => hover(i, true)}
                  onPointerLeave={() => hover(i, false)}
                  className="pointer-events-auto cursor-pointer"
                >
                  {on ? <circle r={34} className="lab-pulse" /> : null}
                  {!on && mode === 'roles' && linked.has(n.id) ? <circle r={44} className="lab-halo" /> : null}
                  <circle r={on ? 36 : 30} fill={on ? 'var(--accent)' : 'var(--ink)'} className="lab-node" />
                  {n.icon ? (
                    <g transform="translate(-14 -14)" color={on ? 'var(--accent-ink)' : 'var(--bg)'}>
                      <Icon name={n.icon} size={28} />
                    </g>
                  ) : (
                    <text y={7} textAnchor="middle" fontSize={20} fontWeight={700} fill={on ? 'var(--accent-ink)' : 'var(--bg)'}>
                      {n.badge}
                    </text>
                  )}
                  {mode !== 'areas' ? (
                    <text y={62} textAnchor="middle" fontSize={19} fontWeight={700} className="lab-node-label lab-halo-text" fill={on ? 'var(--ink)' : 'var(--muted)'}>
                      {n.label}
                    </text>
                  ) : null}
                </g>
              );
            })}

            <g key={`sats-${mode}-${active.id}`}>
              {active.skills.map((name, j) => {
                const th = (j * TAU) / active.skills.length;
                const cos = Math.cos(th);
                return (
                  <g
                    key={name}
                    ref={(el) => {
                      satEls.current[j] = el;
                    }}
                    transform={`translate(${round(home.x + SAT_RING * cos)} ${round(home.y + SAT_RING * Math.sin(th))})`}
                  >
                    <circle r={9} fill="var(--bg)" stroke="var(--ink)" strokeWidth={2} />
                    <text
                      ref={(el) => {
                        satTextEls.current[j] = el;
                      }}
                      x={round(20 * cos)}
                      y={round(26 * Math.sin(th) + 7)}
                      textAnchor={cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle'}
                      fontSize={20}
                      fontWeight={600}
                      fill="var(--ink)"
                      className="lab-skill-label lab-halo-text"
                    >
                      {name}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div className="pad relative mt-2 lg:absolute lg:top-10 lg:left-0 lg:mt-0">
          <InkTitle
            id="graph-title"
            lead={copy[mode].lead}
            title={copy[mode].rest}
            inkLength={titleLength}
            // its first line (lead) is bold, the second thin, as on the other section heads
            className="text-[clamp(30px,3.2vw,50px)] leading-none font-extralight tracking-[-0.045em] [text-shadow:0_0_14px_var(--bg),0_0_5px_var(--bg)]"
          />
          <p className="m-0 mt-4 max-w-[24rem] text-[16px] leading-[1.5] text-muted [text-shadow:0_0_10px_var(--bg),0_0_4px_var(--bg)]">{copy[mode].hint}</p>
        </div>

        <div className="pad relative z-10 min-w-0 py-8 lg:ml-auto lg:w-[min(40%,560px)] lg:py-12">
          <div role="group" aria-label={copy[mode].choose} className="flex flex-wrap gap-2">
            {(mode === 'roles' ? [...nodes].reverse() : nodes).map((n) => (
              <button
                key={n.id}
                type="button"
                aria-pressed={n.id === active.id}
                onClick={() => pick(n.id)}
                data-pinch=""
                className="h-10 cursor-pointer rounded-[4px] border border-line-strong bg-bg px-4 text-[14px] font-semibold text-ink transition-colors hover:border-ink aria-pressed:border-red-hi aria-pressed:bg-red-hi aria-pressed:text-on-red"
              >
                {n.label}
              </button>
            ))}
          </div>

          {/* One flat red card, as on the reference (there: lilac). aria-live so a screen reader hears the change. */}
          <div ref={card} aria-live="polite" className="mt-5 rounded-md bg-red-hi p-7 text-on-red sm:p-9">
            <p className="m-0 text-[14px] font-semibold text-on-red/80">{shown.panel.kicker}</p>
            <h3 className="mt-3 text-[clamp(24px,2.2vw,32px)] leading-[1.1] font-bold tracking-[-0.03em]">{shown.panel.title}</h3>
            {shown.panel.sub ? <p className="m-0 mt-1 text-[17px] font-semibold text-on-red/80">{shown.panel.sub}</p> : null}
            {shown.panel.note ? <p className="m-0 mt-1 text-[14px] text-on-red/80">{shown.panel.note}</p> : null}
            <p className="m-0 mt-5 text-[16px] leading-[1.6]">{shown.panel.body}</p>

            {shown.panel.metric ? (
              <p className="m-0 mt-7 grid gap-2 border-t border-on-red/25 pt-6">
                <span className="text-[clamp(24px,2.4vw,36px)] leading-[1.1] font-bold tracking-[-0.03em]">{shown.panel.metric.value}</span>
                <span className="text-[14px] leading-[1.45] text-on-red/85">{shown.panel.metric.label}</span>
              </p>
            ) : null}

            <ul className="m-0 mt-7 flex list-none flex-wrap gap-1.5 p-0">
              {shown.skills.map((skill) => (
                <li key={skill} data-pinch="" className="rounded-[4px] border border-on-red/30 bg-on-red/15 px-2.5 py-1 text-[13px] font-semibold">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* the dot that carries a pick from the graph to the card */}
      <span ref={dot} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-30 -mt-2 -ml-2 size-4 rounded-full bg-red-hi opacity-0" />
    </section>
  );
}
