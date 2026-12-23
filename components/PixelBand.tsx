import type { CSSProperties } from 'react';

// A pixel band across the top or bottom edge of a section: 16px squares on a 20px grid, running left to
// right as faded, strong, faded. Every square is in place at the centre of the edge; they thin out and
// fade towards both ends and away from the edge. It is one colour (the accent) in several strengths.
// The squares are an SVG used as a mask over an accent-coloured strip, so the colour follows the theme.
// The band is two strips: the right half, and the same thing mirrored for the left. Nothing here moves.
const cell = 20;
const square = 16;
const rows = 5;
const strengths = [1, 0.75, 0.5, 0.3, 0.15];

// The same "random" value (0 to 1) for the same square everywhere. Whole-number maths only, so the
// server and the browser always agree (this is also imported by client components).
const noise = (row: number, col: number, seed: number) => {
  let h = Math.imul(row + 1, 73856093) ^ Math.imul(col + 1, 19349663) ^ Math.imul(seed, 83492791);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const dataUrl = (svg: string) => `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}")`;

/** One half of the band, `cols` squares long, strongest at its top left (the centre of the edge). */
function pixelMask(cols: number) {
  const paths = strengths.map(() => '');
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // 1 at the centre of the edge, towards 0 at the far end and the last row
      const near = (1 - col / cols) * (1 - (0.7 * row) / rows);
      if (noise(row, col, 1) > near ** 1.2) continue;
      const strength = near * (0.6 + 0.4 * noise(row, col, 2));
      const level = strengths.findIndex((s) => strength >= s - 0.12);
      // 2px in from the centre line, so the two halves keep the grid's 4px gap between them
      paths[level === -1 ? strengths.length - 1 : level] += `M${col * cell + 2} ${row * cell}h${square}v${square}h-${square}z`;
    }
  }
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${cols * cell}' height='${rows * cell}'>` +
    paths.map((d, i) => (d ? `<path fill-opacity='${strengths[i]}' d='${d}'/>` : '')).join('') +
    '</svg>';
  return dataUrl(svg);
}

// Shorter halves on narrow screens, so the squares stay 16px and the band still fades out before the edge.
const masks = { '--px-sm': pixelMask(9), '--px-md': pixelMask(18), '--px-lg': pixelMask(34) } as CSSProperties;
const strip =
  'absolute inset-y-0 left-1/2 w-1/2 bg-accent [mask-image:var(--px-sm)] [mask-repeat:no-repeat] sm:[mask-image:var(--px-md)] lg:[mask-image:var(--px-lg)]';

/** `at` is the edge of the section the band sits on; the squares are densest along that edge. */
export function PixelBand({ at }: { at: 'top' | 'bottom' }) {
  return (
    <div aria-hidden="true" style={masks} className={`pointer-events-none relative h-[100px] overflow-hidden ${at === 'bottom' ? '-scale-y-100' : ''}`}>
      <div className={strip} />
      <div className={`${strip} origin-left -scale-x-100`} />
    </div>
  );
}

// ---------- Section head patches ----------
// Every section head except the experience graph's has a patch of squares at its side. The square is
// the same everywhere (16px on the 20px grid, in the accent colour); what differs per section is the
// pattern: how far the patch reaches, how many squares it has, and how the faint squares over it move.
// A patch starts in the corner it is anchored to and fades away from it both ways: one in a bottom
// right corner fades to the left and upwards. Squares drop out at random as it fades and its outline
// is ragged, so it never reads as a rectangle. Row 0 is the row on the anchored edge and column 0
// the one in the corner.

/** How the faint squares travel, in the patch's own direction (a mirrored patch mirrors it): see px-move in globals.css. */
type Move = 'left' | 'right' | 'up' | 'down' | 'slant' | 'blink';

type Look = {
  /** Picks the "random" squares, so no two patches drop the same ones. */
  seed: number;
  /** How far the patch reaches along the edge and away from it, as a share of its 12 columns and 4 rows. Over 1 runs off the patch. */
  reach: [along: number, away: number];
  /** The share of squares kept in the corner: 1 is every one, 0.5 half. */
  fill: number;
  /** How readily squares drop out towards the far end: 1 thins steadily, under 0.5 stays full until near the end. */
  cull: number;
  /** The share of cells in the travelling tile that hold a faint square. */
  drift: number;
  move: Move;
};

const headCols = 12;
const headRows = 4;

const looks = {
  // Services: a medium cluster; a few squares step sideways into it.
  cluster: { seed: 1, reach: [1, 1.1], fill: 1, cull: 1, drift: 0.19, move: 'left' },
  // How it works: the fewest squares, a thin scatter; a couple step towards the edge.
  scatter: { seed: 11, reach: [1.1, 1.4], fill: 0.5, cull: 0.7, drift: 0.1, move: 'up' },
  // Work: long and low; squares run quickly out of the corner.
  run: { seed: 23, reach: [1.05, 0.75], fill: 1, cull: 0.6, drift: 0.25, move: 'right' },
  // How I work: the most squares; the faint ones fade in and out in place.
  block: { seed: 37, reach: [0.95, 1.5], fill: 1, cull: 0.45, drift: 0.3, move: 'blink' },
  // Credentials: a long thin line along the edge; squares step across it on a slant.
  edge: { seed: 41, reach: [1.15, 0.6], fill: 0.9, cull: 0.8, drift: 0.12, move: 'slant' },
  // Contact: short, packed into the corner; squares fall slowly away from the edge.
  corner: { seed: 53, reach: [0.6, 1.3], fill: 0.95, cull: 0.7, drift: 0.16, move: 'down' },
} satisfies Record<string, Look>;
export type PixelLook = keyof typeof looks;

const squareAt = (row: number, col: number) => `M${col * cell + 2} ${row * cell}h${square}v${square}h-${square}z`;

function lookMask({ seed, reach: [along, away], fill, cull }: Look) {
  // one path per strength, in steps of 0.05
  const paths = new Map<number, string>();
  for (let row = 0; row < headRows; row++) {
    for (let col = 0; col < headCols; col++) {
      // 0 in the corner, 1 where the patch ends; each square is nudged nearer or further, which makes the outline ragged
      const far = Math.hypot(col / (headCols * along), row / (headRows * away)) + (noise(row, col, seed + 4) - 0.5) * 0.3;
      const near = 1 - far;
      if (near <= 0 || noise(row, col, seed) > fill * Math.min(1, near) ** cull) continue;
      const strength = Math.min(1, near) ** 0.6 * (0.7 + 0.3 * noise(row, col, seed + 1));
      const level = Math.max(2, Math.round(strength * 20));
      paths.set(level, (paths.get(level) ?? '') + squareAt(row, col));
    }
  }
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${headCols * cell}' height='${headRows * cell}'>` +
    [...paths].map(([level, d]) => `<path fill-opacity='${level / 20}' d='${d}'/>`).join('') +
    '</svg>';
  return dataUrl(svg);
}

// The faint squares that travel over a head's patch, on the same grid: a tile eight columns by four
// rows (160 x 80px) that repeats both ways, so a loop of whole tiles has no seam. Each look has its
// own tile, with more or fewer squares in it.
function driftMask({ seed, drift }: Look) {
  let faint = '';
  let fainter = '';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      if (noise(row, col, seed + 2) > drift) continue;
      if (noise(row, col, seed + 3) > 0.5) faint += squareAt(row, col);
      else fainter += squareAt(row, col);
    }
  }
  return dataUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${8 * cell}' height='${4 * cell}'>` +
      `<path fill-opacity='0.5' d='${faint}'/><path fill-opacity='0.3' d='${fainter}'/>` +
      '</svg>',
  );
}

const lookStyles = Object.fromEntries(
  Object.entries(looks).map(([name, look]) => [name, { '--px-corner': lookMask(look), '--px-drift': driftMask(look) } as CSSProperties]),
) as Record<PixelLook, CSSProperties>;

// ---------- Corner patches ----------
// A patch for a corner of a box. The mask is densest at its own top left, so the other corners are
// the same patch turned round.
// - `bottom-right`: the service columns (ServiceReel.tsx). `top-left`: the red contact panel
//   (Contact.tsx), over twice as long. Both are the plain cluster of squares and do not move.
// - `head`, `top-right` and `bottom-left` are the section head patches described above, 240px wide
//   and four rows (76px) tall. `head` sits on the rule under the head, at the right. `top-right` is
//   in the corner of a section with no such rule. `bottom-left` is the Work section's, at the foot
//   of the column its name sticks in.
// A patch takes the accent colour of wherever it sits, so it is white on a red surface.
const corner = { '--px-corner': pixelMask(8), '--px-corner-lg': pixelMask(18) } as CSSProperties;

const corners = {
  'bottom-right': 'right-0 bottom-0 h-[100px] w-[160px] -scale-100',
  // hidden on phones and small tablets, where the title reaches far enough right to run into it
  head: 'max-md:hidden right-0 bottom-0 h-[76px] w-[240px] -scale-100',
  'top-right': 'top-0 right-0 h-[76px] w-[240px] -scale-x-100',
  'bottom-left': 'bottom-0 left-0 h-[76px] w-[240px] -scale-y-100',
  'top-left': 'top-0 left-0 h-[100px] w-[360px] max-w-full',
};
const still = 'bg-accent [mask-repeat:no-repeat]';
// The head patches move: a few faint squares travel over the patch, a different way on each.
const moving: (keyof typeof corners)[] = ['head', 'top-right', 'bottom-left'];

type CornerProps = {
  at?: keyof typeof corners;
  /** The pattern and movement of a head patch. The box corners are always the plain cluster. */
  look?: PixelLook;
  className?: string;
};

export function PixelCorner({ at = 'bottom-right', look = 'cluster', className = '' }: CornerProps) {
  const place = `pointer-events-none absolute ${corners[at]} ${className}`;
  if (!moving.includes(at)) {
    return (
      <div
        aria-hidden="true"
        style={corner}
        className={`${place} ${still} ${at === 'top-left' ? '[mask-image:var(--px-corner-lg)]' : '[mask-image:var(--px-corner)]'}`}
      />
    );
  }
  // data-reveal: Reveal.tsx sets data-live on the patch while it is on screen, and the squares only
  // travel then (px-move in globals.css). The travelling sheet is the patch plus one tile wide and
  // two tiles tall, so it can step a whole tile sideways, up, down or on a slant and still cover the patch.
  // px-fade fades the whole patch, travelling squares included, away from its corner.
  return (
    <div aria-hidden="true" data-reveal style={lookStyles[look]} className={`${place} px-fade overflow-hidden`}>
      <div className={`absolute inset-0 ${still} [mask-image:var(--px-corner)]`} />
      <div data-move={looks[look].move} className="px-move absolute top-0 left-0 h-[240px] w-[400px] bg-accent [mask-image:var(--px-drift)] [mask-repeat:repeat]" />
    </div>
  );
}
