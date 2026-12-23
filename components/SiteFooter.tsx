import Link from 'next/link';
import { profile } from '@/content/resume';

const columns = [
  {
    title: 'Work',
    links: [
      { href: '/#work', label: 'Selected work' },
      { href: '/#experience', label: 'Experience' },
      { href: '/#help', label: 'What I build' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { href: '/#writing', label: 'Build notes' },
      { href: '/#stack', label: 'Stack' },
      { href: '/#principles', label: 'How I work' },
    ],
  },
  {
    title: 'Get in touch',
    links: [
      ...(profile.email ? [{ href: `mailto:${profile.email}`, label: 'Email', external: true }] : []),
      ...(profile.linkedin ? [{ href: profile.linkedin, label: 'LinkedIn', external: true }] : []),
      ...(profile.github ? [{ href: profile.github, label: 'GitHub', external: true }] : []),
      ...(profile.dribbble ? [{ href: profile.dribbble, label: 'Dribbble', external: true }] : []),
    ],
  },
];

export function SiteFooter() {
  return (
    <footer id="contact" className="band">
      <div className="cells grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div className="pad col-span-2 py-10 lg:col-span-1">
          <Link href="/" className="font-display text-[20px] font-bold tracking-[-0.02em]">
            {profile.name}
          </Link>
          <p className="mt-3 max-w-[24rem] text-[15px] text-muted">
            I&apos;m a principal-level engineer with {profile.experience} of experience building and leading production web
            applications for clients across the US, Europe and Asia&#8209;Pacific.
            {profile.linkedin ? (
              <>
                {' '}
                The quickest way to reach me is on{' '}
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="rule-link text-ink hover:text-accent">
                  LinkedIn
                </a>
                .
              </>
            ) : null}
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="pad py-10">
            {/* h2: the footer follows the page's sections, so a deeper level would skip one */}
            <h2 className="font-mono text-[12px] leading-[1.04] font-normal tracking-[0.08em] text-faint uppercase">{col.title}</h2>
            <ul className="mt-4 grid gap-2.5 text-[15px]">
              {col.links.map((l) => (
                <li key={l.label}>
                  {'external' in l && l.external ? (
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="rule-link hover:text-accent">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="rule-link hover:text-accent">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="pad flex flex-wrap justify-between gap-4 border-t border-line py-5 font-mono text-[12px] text-faint">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with Next.js, TypeScript and Tailwind</span>
      </div>
    </footer>
  );
}
