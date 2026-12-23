import { copy, workSteps } from '@/content/resume';
import { Band } from './Band';

// The steps a client goes through, from the first chat to launch.
export function HowItWorks() {
  return (
    <Band id="process" label={copy.howItWorks.label} title={copy.howItWorks.title} pixels="scatter">
      <ol className="cells m-0 list-none p-0 md:grid-cols-2 xl:grid-cols-4">
        {workSteps.map((s, i) => (
          <li key={s.title} className="pad grid content-start gap-5 py-10 lg:py-14">
            <span className="text-sm font-semibold text-red-hi tabular-nums dark:text-accent">{String(i + 1).padStart(2, '0')}</span>
            <div className="space-y-3">
              <h3 className="text-[clamp(20px,1.7vw,24px)] leading-[1.2] font-medium">{s.title}</h3>
              <p className="m-0 text-base text-muted font-light">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Band>
  );
}
