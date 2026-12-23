import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants';
import { leftovers } from './content/site.config';

// The host serves the site from the domain root, so this stays empty there and locally.
// Set NEXT_PUBLIC_BASE_PATH only when hosting under a sub-folder.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default function config(phase: string): NextConfig {
  const left = phase === PHASE_PRODUCTION_BUILD ? leftovers() : [];
  if (left.length) {
    const note = `The site has a new address, but these still belong to the original owner: ${left.join(', ')}. See docs/customising.md.`;
    console.warn(process.env.GITHUB_ACTIONS ? `::warning::${note}` : `\n⚠ ${note}\n`);
  }
  return {
    output: 'export',
    // `next build` always compiles into .next when exporting, whatever distDir says. The dev server
    // gets its own folder, so a production build can run beside `next dev` without breaking it.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : undefined,
    // This folder, even when a parent folder has a lockfile of its own.
    outputFileTracingRoot: __dirname,
    basePath: basePath || undefined,
    trailingSlash: true,
    images: { unoptimized: true },
    reactStrictMode: true,
  };
}
