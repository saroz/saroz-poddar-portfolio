import { stack } from '@/content/resume';
import { Band } from './Band';
import { Icon } from './Icon';

export function StackGrid() {
  return (
    <Band
      id="stack"
      label="The stack"
      title="Six areas I work across"
      intro="Front-end is home. The rest is what it takes to get a frontend in front of real users and keep it there."
    >
      <div className="cells sm:grid-cols-2 xl:grid-cols-3">
        {stack.map((area) => (
          <article key={area.title} className="group pad flex flex-col gap-4 py-10 transition-colors hover:bg-surface lg:py-14">
            <span data-pinch className="grid size-11 place-items-center rounded-[6px] border border-line bg-surface text-ink transition-colors group-hover:border-accent group-hover:text-accent">
              <Icon name={area.icon} size={20} />
            </span>
            <h3 className="mt-2 text-[24px]">{area.title}</h3>
            <p className="max-w-[26rem] text-[16px] text-muted">{area.body}</p>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-3">
              {area.tags.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Band>
  );
}
