import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { copy, profile, projects } from '@/content/resume';
import { Button } from '@/components/Button';
import { pageMetadata } from '@/lib/seo';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/work/${project.slug}/`,
    // A page with no write-up yet is only a summary: keep it out of search results until it has one.
    index: project.story.length > 0,
  });
}

const text = copy.workPage;

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  const meta = [
    { k: text.type, v: project.kind },
    ...(project.year ? [{ k: text.year, v: String(project.year) }] : []),
    // "case study soon" reads as unfinished, so only a real state (shipped, in progress) is shown.
    ...(project.status === 'case study soon' ? [] : [{ k: text.status, v: <span className="status" data-state={project.status}>{project.status}</span> }]),
    { k: text.stack, v: project.tags.join(', ') },
  ];

  return (
    <article>
      <div className="pad flex h-14 items-center border-b border-line">
        <Button href="/#work" variant="ghost" size="sm" lead="arrow-left" className="-ml-4">
          {text.back}
        </Button>
      </div>

      <header className="pad grid gap-6 py-16 lg:py-24">
        <p className="label">{project.kind}</p>
        <h1 className="max-w-[18ch] text-[clamp(44px,6vw,96px)] leading-[0.95] font-extrabold tracking-[-0.045em]">{project.title}</h1>
        <p className="max-w-[40rem] text-[19px] text-muted">{project.summary}</p>
      </header>

      <dl className="cells grid-cols-2 border-t border-line lg:grid-cols-4">
        {meta.map((m) => (
          <div key={m.k} className="pad grid gap-1.5 py-5">
            <dt className="font-mono text-[12px] tracking-[0.08em] text-faint uppercase">{m.k}</dt>
            <dd className="m-0 text-[15px] font-medium">{m.v}</dd>
          </div>
        ))}
      </dl>

      <div className="band">
        {project.story.length > 0 ? (
          project.story.map((s, i) => (
            <section key={s.heading} className="grid border-b border-line lg:grid-cols-[280px_minmax(0,1fr)]">
              <div className="pad pt-10 lg:py-12">
                <span className="font-mono text-[13px] text-faint tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="pad grid max-w-[52rem] gap-4 pt-3 pb-12 lg:border-l lg:border-line lg:py-12">
                <h2 className="text-[32px]">{s.heading}</h2>
                <p className="text-[18px] leading-[1.7] text-muted">{s.body}</p>
              </div>
            </section>
          ))
        ) : (
          <section className="pad grid gap-3 border-b border-line py-16">
            <h2 className="text-[32px]">{text.pendingTitle}</h2>
            <p className="max-w-[40rem] text-[18px] text-muted">
              {text.pendingBody}
              {profile.email ? (
                <>
                  {' '}
                  <a href={`mailto:${profile.email}`} className="rule-link text-ink hover:text-accent">
                    {text.pendingEmail}
                  </a>
                </>
              ) : null}
              .
            </p>
          </section>
        )}
      </div>

      <Link href={`/work/${next.slug}/`} className="pad group flex flex-wrap items-center justify-between gap-6 py-12 transition-colors hover:bg-surface">
        <span className="label label-plain">{text.next}</span>
        <span className="flex items-center gap-4 font-display text-[clamp(28px,3.4vw,48px)] font-bold tracking-[-0.035em]">
          {next.title}
          <Icon name="arrow-right" size={32} className="transition-transform group-hover:translate-x-1 group-hover:text-accent" />
        </span>
      </Link>
    </article>
  );
}
