import Link from 'next/link';
import { copy, routes } from '@/content/resume';
import { Band } from './Band';
import { Icon } from './Icon';

export function NeedRouter() {
  return (
    <Band id="help" label={copy.help.label} title={copy.help.title} intro={copy.help.intro}>
      <div className="cells md:grid-cols-2">
        {routes.map((r) => (
          <div key={r.title} className="pad grid content-start gap-7 py-10 lg:py-14">
            <div>
              <h3 className="text-2xl font-bold">{r.title}</h3>
              <p className="mt-2 text-base text-muted">{r.sub}</p>
              <p className="mt-4 text-[15px] text-muted">
                <span className="font-semibold text-ink">{copy.help.goodFor}:</span> {r.goodFor.map((g) => g.label).join(', ')}.
              </p>
            </div>
            <ul className="border-t border-line">
              {[r.example, { label: r.ask, href: '/#contact' }].map((l) => (
                <li key={l.label} className="border-b border-line">
                  <Link href={l.href} className="group flex min-h-12 items-center justify-between gap-4 py-3 text-[16px] font-medium">
                    <span className="rule-link min-w-0 group-hover:text-accent">{l.label}</span>
                    <Icon name="arrow-right" size={16} className="shrink-0 text-ink transition-transform group-hover:translate-x-[3px]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {routes.length % 2 === 1 ? <div aria-hidden="true" className="hidden md:block" /> : null}
      </div>
    </Band>
  );
}
