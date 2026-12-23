import type { Metadata } from 'next';
import { copy, profile } from '@/content/resume';

type PageMeta = {
  title: string;
  description: string;
  /** Path from the site root, with its trailing slash: "/play/". */
  path: string;
  /** False keeps a page out of search results (thin pages); its links are still followed. */
  index?: boolean;
};

// app/opengraph-image.png, as the export serves it. Only the home page picks the file up by itself.
const cardImage = { url: '/opengraph-image.png', width: 1200, height: 630, alt: copy.meta.cardAlt };

/**
 * Metadata for a page below the home page. A page-level `openGraph` or `twitter` object replaces the
 * root layout's one whole, so the shared fields are repeated here; without the `twitter` block a page
 * would show the home page's title on its card, and without `images` it would have no card image.
 */
export function pageMetadata({ title, description, path, index = true }: PageMeta): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: profile.name, locale: 'en_US', title, description, url: path, images: [cardImage] },
    twitter: { card: 'summary_large_image', title, description, images: [cardImage] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** A picture in public/, under the base path. next/image adds that path only to imported files. */
export const imagePath = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/${path.replace(/^\/+/, '')}`;

/** JSON-LD for a <script> tag. "<" is escaped so no value can ever close the tag early. */
export const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
