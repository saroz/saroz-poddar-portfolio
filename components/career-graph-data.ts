// Turns the resume content into the three node sets the career graph draws: roles (one ring per job,
// oldest in the middle), skill areas and projects (each set on one shared ring).
// Distances are in the graph's SVG units: a 1200 × 1200 drawing with 0,0 at the centre.
import type { IconName } from '@/components/Icon';
import { copy, experience, otherRoles, projects, stack } from '@/content/resume';

export type GraphNode = {
  id: string;
  /** Short name drawn under the node and on its selector button. */
  label: string;
  /** Text inside the node circle (roles: the start year). Areas use `icon` instead. */
  badge?: string;
  icon?: IconName;
  /** Text set along the node's ring (roles: the dates). */
  ringLabel?: string;
  /** Radius of the ring the node orbits on. */
  ring: number;
  /** Starting angle in radians, clockwise from three o'clock. */
  angle: number;
  /** Seconds for one full orbit. */
  period: number;
  skills: string[];
  panel: {
    kicker: string;
    title: string;
    sub?: string;
    /** Roles: an earlier title at the same company. */
    note?: string;
    body: string;
    metric?: { value: string; label: string };
  };
};

export const rad = (deg: number) => (deg * Math.PI) / 180;
// Node and the browser can differ in the last digit of sin/cos; rounding keeps the server HTML and hydration identical.
export const round = (v: number) => Math.round(v * 100) / 100;

// "Devfinity, LLC" → "Devfinity"; "Optimum Futurist Tech" → "Optimum"; "Himalayan Host Pvt. Ltd." → "Himalayan Host".
export const shortName = (company: string) => (company.startsWith('Himalayan Host') ? 'Himalayan Host' : company.split(/[ ,]/)[0]);

/** The graph's node id for a company name. */
export const roleIdFor = (company: string) => shortName(company).toLowerCase().replace(/ /g, '-');

// "Mar 2022" → 202203, for sorting.
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const when = (label: string) => Number(label.slice(-4)) * 100 + months.indexOf(label.slice(0, 3)) + 1;

// Every role, oldest first: the five on the home page plus the three kept in `otherRoles`.
const career = [...experience, ...otherRoles.map((r) => ({ ...r, metric: undefined, where: undefined }))].sort(
  (a, b) => when(a.start) - when(b.start),
);

// Oldest role on the innermost ring, each later one a ring further out and 135° round, which keeps
// neighbouring rings' nodes well apart. Inner rings turn faster, like planets, so the picture keeps changing.
export const roleNodes: GraphNode[] = career.map((role, i) => {
  // The ring and badge show the whole time at the company; the card dates the current title, which
  // after a promotion starts where the previous title ended.
  const dates = copy.graph.dates(role.start, role.end);
  const previous = 'previous' in role ? role.previous : undefined;
  const titleDates = previous ? copy.graph.dates(previous.end, role.end) : dates;
  return {
    id: roleIdFor(role.company),
    label: shortName(role.company),
    badge: `’${role.start.slice(-2)}`,
    ringLabel: dates,
    ring: 110 + i * 45,
    angle: rad(-150 + i * 135),
    period: 64 + i * 13,
    skills: role.tags,
    panel: {
      kicker: `${titleDates}${role.where ? ` · ${role.where}` : ''}`,
      title: role.title,
      sub: role.company,
      note: previous ? copy.graph.promoted(previous.title, previous.start, previous.end) : undefined,
      body: role.summary,
      metric: role.metric,
    },
  };
});

// The skill areas share one ring and one speed, evenly spaced, so they keep their spacing.
export const areaNodes: GraphNode[] = stack.map((area, i) => ({
  id: area.icon,
  label: area.title,
  icon: area.icon,
  ring: 290,
  angle: rad(-90 + (i * 360) / stack.length),
  period: 110,
  skills: area.tags,
  panel: { kicker: copy.graph.areaKicker, title: area.title, body: area.body },
}));

// Projects share one ring too. Their satellites are the tools each was built with.
export const projectNodes: GraphNode[] = projects.map((p, i) => ({
  id: p.slug,
  label: p.short,
  icon: p.icon,
  ring: 290,
  angle: rad(-90 + (i * 360) / projects.length),
  period: 110,
  skills: p.tags,
  panel: {
    kicker: `${p.kind}${p.year ? `, ${p.year}` : ''}`,
    title: p.title,
    sub: p.company,
    body: p.summary,
  },
}));

/** skill → the roles that list it, so a skill can link the roles that share it. */
export const rolesBySkill = new Map<string, GraphNode[]>();
for (const node of roleNodes) {
  for (const skill of node.skills) {
    rolesBySkill.set(skill, [...(rolesBySkill.get(skill) ?? []), node]);
  }
}

/** Small unnamed bodies on the rings between the nodes. They only exist to feed the line web. */
export const drifters = [
  { ring: 155, period: -46, angle: 0.4, r: 5 },
  { ring: 225, period: 58, angle: 2.1, r: 4 },
  { ring: 295, period: -74, angle: 4.0, r: 6 },
  { ring: 365, period: 90, angle: 1.2, r: 4 },
  { ring: 468, period: -120, angle: 3.3, r: 5 },
  { ring: 540, period: 140, angle: 5.2, r: 4 },
];

/** Rings beyond the nodes, large enough to run off the edges of the stage. */
export const outerRings = [468, 540, 640, 760, 900, 1060];

/** Words set along the first outer ring: the other way of cutting the same career. */
export const outerWords = {
  roles: stack.map((a) => a.title),
  areas: career.map((r) => r.company),
  projects: stack.map((a) => a.title),
};
