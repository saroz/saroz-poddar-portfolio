import type { CSSProperties } from 'react';
import type { Route } from '@/content/resume';

// How a project of this kind goes, from the first talk to delivery: the timeline on the back of a
// service column ("Know more"). Each step is a ring, its name, and a line about it. A dotted line
// joins the rings; it starts at a registration mark (+) above the first ring and ends at one below
// the last (.reg, the site's mark). When the timeline appears, the dotted line turns red from the top
// down, piece by piece, and each ring fills as the line reaches it. After that the rings blink
// together: a faint halo that grows and fades (svc-flow-* in globals.css). The
// blink loops, but the timeline is only in the page while its column is turned over. With reduced
// motion everything is simply drawn.
// In a short window the steps are in two columns of three, each with its own line and marks.

// Seconds between one step lighting up and the next.
const STEP = 0.3;

const at = (seconds: number) => ({ '--d': `${seconds.toFixed(2)}s` }) as CSSProperties;

// A piece of the dotted line: a grey track, and the red line that is uncovered over it.
function Line({ delay, className }: { delay: number; className: string }) {
  return (
    <span aria-hidden="true" className={`svc-flow-dots absolute left-[5px] w-0.5 text-line-strong ${className}`}>
      <span style={at(delay)} className="svc-flow-dots svc-flow-line block size-full text-accent" />
    </span>
  );
}

// Shown only where the steps are in two columns, and hidden only there.
const twoCols = 'hidden short:group-data-pin/reel:block';
const oneCol = 'short:group-data-pin/reel:hidden';

export function ServiceFlow({ steps }: { steps: Route['flow'] }) {
  const half = Math.ceil(steps.length / 2);
  const last = steps.length - 1;
  return (
    <ol className="m-0 grid list-none gap-x-10 p-0 pt-6 pb-1.5 short:group-data-pin/reel:grid-flow-col short:group-data-pin/reel:grid-cols-2 short:group-data-pin/reel:grid-rows-3">
      {steps.map((s, i) => {
        const lit = 0.3 + i * STEP; // when this step's ring fills
        // the start of a line: the first step, and the first step of the second column
        const start = i === 0 ? '' : i === half ? twoCols : null;
        // the end of a line: the last step, and the last step of the first column
        const end = i === last ? '' : i === half - 1 ? twoCols : null;
        return (
          <li key={s.step} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 pb-3 sm:pb-7 short:group-data-pin/reel:pb-5">
            {start !== null ? (
              <>
                <span aria-hidden="true" className={`reg -top-[23.5px] left-[0.5px] ${start}`} />
                <Line delay={lit - 0.2} className={`-top-[11px] h-[14px] ${start}`} />
              </>
            ) : null}
            {i < last ? <Line delay={lit + 0.15} className={`top-[21px] -bottom-[3px] ${i === half - 1 ? oneCol : ''}`} /> : null}
            {end !== null ? (
              <>
                <Line delay={lit + 0.15} className={`top-[21px] bottom-[7px] ${end}`} />
                <span aria-hidden="true" className={`reg -bottom-[5.5px] left-[0.5px] ${end}`} />
              </>
            ) : null}
            <span aria-hidden="true" className="relative mt-1.5 size-3 rounded-full border-[1.5px] border-line-strong">
              <span style={at(lit)} className="svc-flow-dot absolute -inset-[1.5px] rounded-full bg-accent" />
              <span className="svc-flow-ping absolute -inset-[1.5px] rounded-full bg-accent" />
            </span>
            <div>
              <p className="text-base leading-6 font-semibold tracking-[-0.01em] text-ink sm:text-[17px]">{s.step}</p>
              <p className="mt-0.5 text-[14px] leading-[1.4] text-muted sm:mt-1 sm:text-[15px] sm:leading-[1.5]">{s.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
