import Link from 'next/link';
import { copy, projects } from '@/content/resume';
import { Icon } from './Icon';
import { StickyStack } from './StickyStack';

const link = 'group inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent';

// "Work/": every project, its name sticking and stacking on the left as you read down.
// Where a write-up exists, the project links to its case study. WorkList.tsx is the earlier version of this section, kept unused.
export function WorkStack() {
  return (
    <StickyStack
      id="work"
      name={copy.work.name}
      label={copy.work.label}
      size="md"
      items={projects.map((p) => ({
        id: p.slug,
        title: p.title,
        content: (
          <div id={`work-${p.slug}`} className="scroll-mt-24">
            <p className="m-0 text-sm font-semibold text-accent">
              {p.kind}
              {p.year ? `, ${p.year}` : ''}
            </p>
            <p className="m-0 mt-3 text-lg font-light">{p.summary}</p>
            <ul className="m-0 mt-6 flex list-none flex-wrap gap-1.5 p-0">
              {p.tags.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
            <p className="m-0 mt-6 text-xs font-normal text-muted">
              {p.story.length ? (
                <Link href={`/work/${p.slug}/`} className={link}>
                  {copy.work.caseStudy}
                  <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-[3px]" />
                </Link>
              ) : (
                <Link href="/#contact" className={link}>
                  {copy.work.pending}
                  <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-[3px]" />
                </Link>
              )}
            </p>
          </div>
        ),
      }))}
    />
  );
}
