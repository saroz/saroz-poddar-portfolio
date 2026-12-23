import { profile } from '@/content/resume';

type Row = [key: string, value: string | string[]];

const rows: Row[] = [
  ['name', profile.name],
  ['role', 'senior frontend, full-stack'],
  ['base', profile.location],
  ['frontend', ['react', 'next', 'typescript']],
  ['cms', ['wordpress', 'gutenberg']],
  ['backend', ['fastapi', 'express']],
  ['ships_to', ['docker', 'eks']],
];

function Value({ value }: { value: string | string[] }) {
  if (typeof value === 'string') return <span className="s">&quot;{value}&quot;</span>;
  return (
    <>
      [
      {value.map((v, i) => (
        <span key={v}>
          <span className="s">&quot;{v}&quot;</span>
          {i < value.length - 1 ? ', ' : ''}
        </span>
      ))}
      ]
    </>
  );
}

export function TerminalCard() {
  return (
    <figure className="term m-0 w-full max-w-[560px] shadow-[0_1px_0_var(--line),0_24px_48px_-24px_rgba(0,0,0,0.35)]" aria-label={`Profile of ${profile.name} as JSON`}>
      <div className="bar flex h-10 items-center justify-between px-4 text-[12px]">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="dot size-2.5 rounded-full" />
          <i className="dot size-2.5 rounded-full" />
          <i className="dot size-2.5 rounded-full" />
        </span>
        <span className="dim">zsh — {profile.shortName.toLowerCase()}@home</span>
      </div>
      <pre className="m-0 overflow-x-auto px-5 pt-4 pb-5">
        <span className="p">❯</span> whoami --json{'\n'}
        {'{\n'}
        {rows.map(([key, value], i) => (
          <span key={key}>
            {'  '}
            <span className="k">&quot;{key}&quot;</span>: <Value value={value} />
            {i < rows.length - 1 ? ',' : ''}
            {'\n'}
          </span>
        ))}
        {'}\n'}
        <span className="p">❯</span> <span className="cursor" />
      </pre>
    </figure>
  );
}
