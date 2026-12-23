import { copy } from '@/content/resume';
import { Band } from './Band';

export function About() {
  return (
    <Band id="about" label={copy.about.label} title={copy.about.title} pixels="run">
      <div className="cells md:grid-cols-3">
        {copy.about.cells.map((c, i) => (
          <div key={c.heading} className="pad relative grid content-start gap-3 py-10 lg:py-14">
            <span aria-hidden="true" className="absolute top-10 right-[var(--pad)] text-sm font-semibold text-red-hi tabular-nums dark:text-accent lg:top-14">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="pt-10 text-[clamp(20px,1.7vw,24px)] leading-[1.2] font-medium">{c.heading}</h3>
            <p className="m-0 mt-2 text-base text-muted font-light">{c.body}</p>
          </div>
        ))}
      </div>
    </Band>
  );
}
