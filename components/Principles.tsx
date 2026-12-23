import { copy, principles } from '@/content/resume';
import { Band } from './Band';

export function Principles() {
  return (
    <Band id="principles" label={copy.principles.label} title={copy.principles.title} pixels="block">
      <div className="cells md:grid-cols-3">
        {principles.map((p, i) => (
          <blockquote key={p.quote} className="pad relative m-0 grid content-between gap-3 py-10 lg:py-14">
            <span aria-hidden="true" className="absolute top-10 right-[var(--pad)] text-sm font-semibold text-red-hi tabular-nums dark:text-accent lg:top-14">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="pt-10 text-[clamp(20px,1.7vw,24px)] leading-[1.2] font-medium">{p.quote}</p>
            <footer className="m-0 mt-2 text-base text-muted font-light">{p.note}</footer>
          </blockquote>
        ))}
      </div>
    </Band>
  );
}
