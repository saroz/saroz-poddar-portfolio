import { credentials, notes, principles } from '@/content/resume';
import { StickyStack } from '@/components/StickyStack';

// The "About/" section with sticky stacked headings (How I work, Background, Build notes).
// Parked: not rendered on any page at the moment. Add <AboutStack /> to a page to bring it back.
export function AboutStack() {
  return (
    <StickyStack
      id="about"
      name="About"
      items={[
        {
          id: 'principles',
          title: 'How I work',
          content: (
            <>
              <p className="m-0 mb-10 text-[0.72em] text-muted">Three rules I keep on every project.</p>
              <ul className="m-0 grid list-none gap-10 p-0">
                {principles.map((p) => (
                  <li key={p.quote}>
                    <p className="m-0 font-semibold">{p.quote}</p>
                    <p className="m-0 mt-2 text-[0.72em] text-muted">{p.note}</p>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          id: 'credentials',
          title: 'Background',
          content: (
            <>
              <p className="m-0 mb-10 text-[0.72em] text-muted">An award, a language certificate and my degree.</p>
              <ul className="m-0 grid list-none gap-10 p-0">
                {credentials.map((c) => (
                  <li key={c.title}>
                    <p className="m-0 font-semibold">{c.title}</p>
                    <p className="m-0 mt-2 text-[0.72em] text-muted">
                      {c.issuer}, {c.date}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          id: 'writing',
          title: 'Build notes',
          content: (
            <>
              <p className="m-0 mb-10 text-[0.72em] text-muted">Notes I wrote while building this site and its WordPress plugin.</p>
              <ol className="m-0 grid list-none gap-5 p-0">
                {notes.map((n) => (
                  <li key={n} className="border-b border-line pb-5">
                    {n}
                  </li>
                ))}
              </ol>
            </>
          ),
        },
      ]}
    />
  );
}
