import { copy, notes } from '@/content/resume';
import { Band } from './Band';

export function Notes() {
  return (
    <Band id="writing" label={copy.notes.label} title={copy.notes.title} intro={copy.notes.intro}>
      <ol className="cells md:grid-cols-2">
        {notes.map((title, i) => (
          <li key={title} className="pad grid grid-cols-[48px_minmax(0,1fr)_auto] items-baseline gap-4 py-8">
            <span className="font-mono text-[13px] text-faint tabular-nums">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="font-sans text-[18px] leading-[1.35] font-semibold tracking-[-0.01em]">{title}</h3>
            <span className="tag">{copy.notes.status}</span>
          </li>
        ))}
        {notes.length % 2 === 1 ? <li aria-hidden="true" className="hidden md:block" /> : null}
      </ol>
    </Band>
  );
}
