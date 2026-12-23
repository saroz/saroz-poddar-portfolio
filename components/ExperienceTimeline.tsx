import { experience } from '@/content/resume';
import { Band } from './Band';

// Three columns from 900px up: dates on a rail, the role, then its headline number.
const row = 'grid min-[900px]:grid-cols-[260px_minmax(0,1.4fr)_minmax(0,1fr)] min-[900px]:divide-x divide-line';

// "Mar 2022" → "2022-03", the machine-readable form <time> needs.
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isoMonth = (label: string) => {
  const [month, year] = label.split(' ');
  return `${year}-${String(months.indexOf(month) + 1).padStart(2, '0')}`;
};

export function ExperienceTimeline() {
  return (
    <Band
      id="experience"
      label="Experience"
      title="My last five roles"
      intro="From designing client websites to leading front-end architecture for a US team. Newest first."
    >
      <ol className="cells m-0 list-none p-0">
        {experience.map((role, i) => {
          const current = role.end === 'Now';
          return (
            <li key={role.company} className={row}>
              <div className="pad relative flex items-start gap-3 pt-7 min-[900px]:py-12">
                {/* timeline rail: a dot per role, joined by a hairline down the cell */}
                <span aria-hidden="true" className="relative mt-[5px] flex-none">
                  <span
                    className={`block size-[9px] rounded-full border-[1.5px] ${
                      current
                        ? 'border-accent bg-accent shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_20%,transparent)]'
                        : 'border-line-strong bg-bg'
                    }`}
                  />
                </span>
                <p className="m-0 font-mono text-[13px] leading-[20px] tracking-[0.04em] text-muted uppercase">
                  <time dateTime={isoMonth(role.start)}>{role.start}</time>
                  <span className="text-faint"> — </span>
                  {current ? <span className="text-ink">Now</span> : <time dateTime={isoMonth(role.end)}>{role.end}</time>}
                  {role.where ? <span className="mt-1 block text-[12px] text-faint normal-case">{role.where}</span> : null}
                </p>
                {i < experience.length - 1 ? (
                  <span aria-hidden="true" className="absolute top-[46px] bottom-0 left-[calc(var(--pad)+4px)] hidden w-px bg-line min-[900px]:block" />
                ) : null}
              </div>

              <div className="pad grid content-start gap-3 pt-4 pb-6 min-[900px]:py-12">
                <h3 className="text-[clamp(22px,1.9vw,28px)] leading-[1.15] font-bold tracking-[-0.025em]">
                  {role.title}
                  <span className="mt-1 block text-[17px] font-semibold tracking-[-0.01em] text-muted">{role.company}</span>
                </h3>
                <p className="m-0 max-w-[40rem] text-[16px] text-muted">{role.summary}</p>
                <ul className="m-0 mt-1 flex list-none flex-wrap gap-1.5 p-0">
                  {role.tags.map((t) => (
                    <li key={t} className="tag">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pad flex items-end gap-4 border-t border-line py-6 min-[900px]:grid min-[900px]:content-end min-[900px]:border-t-0 min-[900px]:py-12">
                <p
                  className={`m-0 font-display text-[clamp(44px,4.6vw,76px)] leading-[0.9] font-extrabold tracking-[-0.05em] ${
                    current ? 'text-accent' : ''
                  }`}
                >
                  {role.metric.value}
                </p>
                <p className="m-0 max-w-[18rem] text-[14px] leading-[1.45] text-muted">{role.metric.label}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Band>
  );
}
