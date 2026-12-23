import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/components/Button';
import { copy, profile } from '@/content/resume';
import { allTerms, levels, tracks } from '@/features/play/terms';
import { jsonLd as toJsonLd, pageMetadata } from '@/lib/seo';

// One static glossary page per Dev Scramble track: every term and explanation as plain HTML,
// so search engines (and people who'd rather read than play) can find them.

type Params = { track: string };

const text = copy.glossaryPage;

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return tracks.map((t) => ({ track: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { track: id } = await params;
  const track = tracks.find((t) => t.id === id);
  if (!track) return {};
  const title = text.title(track.name, allTerms.filter((t) => t.track === id).length);
  const description = text.description(track.blurb);
  return pageMetadata({ title, description, path: `/play/learn/${id}/` });
}

export default async function GlossaryPage({ params }: { params: Promise<Params> }) {
  const { track: id } = await params;
  const track = tracks.find((t) => t.id === id);
  if (!track) notFound();
  const terms = allTerms.filter((t) => t.track === id);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: text.name(track.name),
    url: `${profile.url}/play/learn/${id}/`,
    hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.explain, ...(t.link ? { url: t.link } : {}) })),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <div className="pad flex h-14 items-center border-b border-line">
        <Button href="/play/" variant="ghost" size="sm" lead="arrow-left" className="-ml-4">
          {text.back}
        </Button>
      </div>

      <header className="pad grid gap-5 py-16 lg:py-24">
        <p className="m-0 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">{text.count(terms.length)}</p>
        <h1 className="m-0 max-w-[18ch] font-display text-[clamp(40px,5vw,80px)] leading-[0.98] font-extrabold tracking-[-0.045em]">
          {track.name}
        </h1>
        <p className="m-0 max-w-[40rem] text-[18px] text-muted">{track.blurb}</p>
        <div className="pt-2">
          <Button href="/play/" arrow="arrow-right">
            {text.play}
          </Button>
        </div>
      </header>

      {levels.map((level) => (
        <section key={level.id} aria-labelledby={`level-${level.id}`} className="pad grid gap-4 border-t border-line py-12">
          <h2 id={`level-${level.id}`} className="m-0 font-display text-[clamp(24px,2.2vw,32px)] font-extrabold tracking-[-0.03em]">
            {level.name} <span className="font-mono text-[13px] font-normal tracking-normal text-muted">· {level.who}</span>
          </h2>
          <dl className="m-0 grid border-t border-line">
            {terms
              .filter((t) => t.level === level.id)
              .map((t) => (
                <div key={t.id} className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-8">
                  <dt id={t.id} className="text-[17px] font-semibold">
                    {t.term}
                  </dt>
                  <dd className="m-0 text-[15px] leading-relaxed text-muted">
                    {t.explain}{' '}
                    {t.link ? (
                      <a href={t.link} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4 hover:text-accent">
                        {text.docs}
                      </a>
                    ) : null}
                  </dd>
                </div>
              ))}
          </dl>
        </section>
      ))}
    </article>
  );
}
