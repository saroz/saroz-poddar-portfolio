import { copy, credentials } from '@/content/resume';
import { Band } from './Band';

export function Credentials() {
  return (
    <Band id="credentials" label={copy.credentials.label} title={copy.credentials.title} pixels="edge">
      <ul className="cells m-0 list-none p-0 md:grid-cols-3">
        {credentials.map((c) => (
          <li key={c.title} className="pad grid content-start gap-5 py-10 lg:py-14">
            <p className="m-0 text-xs tracking-[0.08em] text-faint uppercase">
              {c.kind} · {c.date}
            </p>
            <div className="space-y-3">
              <h3 className="text-[clamp(20px,1.7vw,24px)] leading-[1.2] font-medium">{c.title}</h3>
              <p className="m-0 mt-2 text-base text-muted font-light">{c.issuer}</p>
            </div>
          </li>
        ))}
      </ul>
    </Band>
  );
}
