import type { Metadata } from 'next';
import Link from 'next/link';
import { copy, profile } from '@/content/resume';
import { allTerms, tracks } from '@/features/play/terms';
import { PlayApp } from '@/features/play/ui/PlayApp';
import { jsonLd as toJsonLd, pageMetadata } from '@/lib/seo';

const text = copy.playPage;
const title = text.title;
const description = text.description(allTerms.length);

export const metadata: Metadata = pageMetadata({ title, description, path: '/play/' });

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: text.name,
  url: `${profile.url}/play/`,
  applicationCategory: 'GameApplication',
  operatingSystem: 'Any',
  description,
  isAccessibleForFree: true,
  author: { '@type': 'Person', name: profile.name, url: `${profile.url}/` },
};

export default function PlayPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <header className="pad grid gap-6 border-b border-line pt-[clamp(56px,6vw,96px)] pb-[clamp(40px,4.5vw,72px)]">
        <p className="flex items-center gap-3.5 text-[15px] font-semibold text-ink before:h-0.5 before:w-10 before:bg-accent before:content-['']">
          {text.name}
        </p>
        <div className="grid items-end gap-6 min-[900px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] min-[900px]:gap-16">
          <h1 className="max-w-[16ch] font-display text-[clamp(34px,4.2vw,64px)] leading-[1.02] font-bold tracking-[-0.045em]">
            {text.heading}
          </h1>
          <p className="m-0 max-w-[42ch] text-[17px] leading-relaxed text-muted">
            {text.intro}
          </p>
        </div>
      </header>

      <div className="pad py-14 lg:py-20">
        <PlayApp />
      </div>

      <nav aria-labelledby="glossary-title" className="pad grid gap-5 border-t border-line py-14">
        <h2 id="glossary-title" className="m-0 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">
          {text.browse}
        </h2>
        <ul className="m-0 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
          {tracks.map((t) => (
            <li key={t.id}>
              <Link href={`/play/learn/${t.id}/`} className="text-[16px] text-ink underline-offset-4 hover:text-accent hover:underline">
                {text.glossary(t.name)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
