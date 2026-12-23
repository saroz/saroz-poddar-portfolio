'use client';

import Link from 'next/link';
import { useState } from 'react';
import { filters, projects, type Filter } from '@/content/resume';
import { Icon } from './Icon';

const matches = (id: Filter | 'all') => (id === 'all' ? projects : projects.filter((p) => p.filters.includes(id)));
// The project list is static, so each filter's count is worked out once.
const counts = Object.fromEntries(filters.map((f) => [f.id, matches(f.id).length]));

export function WorkList() {
  const [active, setActive] = useState<Filter | 'all'>('all');
  const shown = matches(active);

  return (
    <>
      <div role="group" aria-label="Filter projects by tool" className="pad flex flex-wrap items-center gap-2 border-b border-line py-4">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            className="chip"
            aria-pressed={f.id === active}
            onClick={() => setActive(f.id)}
          >
            {f.label}
            <span className="count">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      {/* Keyed on the filter so the visible rows replay their entrance when it changes. Pointing at
          (or focusing) a row dims the other rows; the row itself only nudges its title and arrow. */}
      <ul key={active} aria-live="polite" className="group/list">
        {shown.map((p, i) => (
            <li key={p.slug} className="animate-row-in border-b border-line last:border-b-0" style={{ animationDelay: `${i * 60}ms` }}>
              <Link
                href={`/work/${p.slug}/`}
                className="pad group grid gap-3.5 py-[clamp(28px,3.4vw,48px)] transition-opacity duration-300 group-has-[a:focus-visible]/list:not-hover:not-focus-visible:opacity-40 group-has-[a:hover]/list:not-hover:not-focus-visible:opacity-40 lg:grid-cols-[88px_minmax(0,1.7fr)_minmax(0,1fr)_40px] lg:items-start lg:gap-10"
              >
                <span className="pt-2.5 font-mono text-[13px] text-faint">{p.year}</span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-accent">{p.kind}</span>
                  <span className="mt-1.5 block font-display text-[clamp(32px,4.2vw,64px)] leading-none font-extrabold tracking-[-0.045em] transition-[translate,color] duration-450 ease-snap group-hover:translate-x-3 group-hover:text-accent group-focus-visible:translate-x-3 group-focus-visible:text-accent">
                    {p.title}
                  </span>
                  <span className="mt-3.5 block max-w-[38rem] text-muted">{p.summary}</span>
                </span>
                <span className="grid content-start gap-3.5 pt-2.5 lg:justify-items-end lg:text-right">
                  <span className="status" data-state={p.status}>
                    {p.status}
                  </span>
                  <span className="flex flex-wrap gap-1.5 lg:justify-end">
                    {p.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </span>
                </span>
                <Icon
                  name="arrow-up-right"
                  size={22}
                  aria-hidden="true"
                  className="mt-2 hidden -translate-x-3 text-accent opacity-0 transition-[translate,opacity] duration-450 ease-snap group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 lg:block"
                />
              </Link>
            </li>
          ))}
      </ul>
      {shown.length === 0 ? <p className="pad py-8 text-muted">No projects with that tag yet.</p> : null}
    </>
  );
}
