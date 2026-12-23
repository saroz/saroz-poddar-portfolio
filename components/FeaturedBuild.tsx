import { Button } from './Button';

const flow = [
  { name: 'WordPress', detail: 'projects, skills, blocks', port: 'wp-json/wp/v2' },
  { name: 'Express + EJS', detail: 'sanitised, server-rendered', port: ':3000' },
  { name: 'htmx + Tailwind', detail: 'filters without a SPA', port: 'hx-get' },
];

export function FeaturedBuild() {
  return (
    <section id="featured" aria-labelledby="featured-title" className="band surface-red">
      <div className="grid lg:grid-cols-2">
        <div className="pad grid content-center gap-6 py-16 lg:py-24">
          <p className="label">Featured build</p>
          <h2 id="featured-title" className="h-sec max-w-[14ch]">
            A portfolio that runs on headless WordPress
          </h2>
          <p className="max-w-[34rem] text-[17px] text-white/85">
            WordPress manages the projects and skills. Express renders the pages on the server, htmx filters them without a
            reload, and a custom React block gives editors a structured intro section. I document every step as I build.
          </p>
          <div>
            <Button href="/work/portfolio/" tone="onRed" arrow="arrow-right">
              Read the case study
            </Button>
          </div>
        </div>

        <div className="pad flex items-center border-t border-white/15 py-16 lg:border-t-0 lg:border-l lg:py-24">
          <ol aria-label="How a request flows" className="w-full max-w-[560px] font-mono text-[13px]">
            {flow.map((step, i) => (
              <li key={step.name}>
                <div data-pinch className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-4 rounded-[6px] border border-white/30 bg-white/[0.04] px-4 py-4">
                  <span className="text-white/55 tabular-nums">0{i + 1}</span>
                  <span>
                    <b className="block font-sans text-[16px] font-semibold">{step.name}</b>
                    <span className="text-white/70">{step.detail}</span>
                  </span>
                  <span className="text-[#ffc45c]">{step.port}</span>
                </div>
                {i < flow.length - 1 ? (
                  <div aria-hidden="true" className="ml-[35px] h-8 border-l border-dashed border-white/35" />
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
