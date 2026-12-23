import type { MetadataRoute } from 'next';
import { profile, projects } from '@/content/resume';
import { tracks } from '@/features/play/terms';

export const dynamic = 'force-static';

// Home, every case study that has a write-up (the rest are noindex until they do), Dev Scramble and its
// glossary pages. Terms and privacy are noindex, so they are not listed. There is no changeFrequency or
// priority (Google ignores both) and no lastmod: a build date on every page would claim changes that did not happen.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${profile.url}/` },
    ...projects.filter((p) => p.story.length > 0).map((p) => ({ url: `${profile.url}/work/${p.slug}/` })),
    { url: `${profile.url}/play/` },
    ...tracks.map((t) => ({ url: `${profile.url}/play/learn/${t.id}/` })),
  ];
}
