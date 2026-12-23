import { Button } from '@/components/Button';
import { copy } from '@/content/resume';
import type { Term, WordResult } from '../engine/types';
import { squareFor, wordScore } from '../engine/score';
import { trackName } from '../terms';

const text = copy.game.summary;

type Props = {
  title: string;
  results: { term: Term; result: WordResult }[];
  best?: number;
  shareStatus: string;
  onShare: () => void;
  onAgain: () => void;
  onMenu: () => void;
  againLabel: string;
};

export function Summary({ title, results, best, shareStatus, onShare, onAgain, onMenu, againLabel }: Props) {
  const total = results.reduce((sum, r) => sum + wordScore(r.result), 0);
  const squares = results.map((r) => squareFor(r.result)).join('');
  const solved = results.filter((r) => !r.result.revealed).length;

  return (
    <div className="grid gap-10">
      <div className="grid justify-items-center gap-4 text-center">
        <p className="m-0 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">{title}</p>
        <p className="m-0 font-display text-[clamp(48px,6vw,88px)] leading-none font-extrabold tracking-[-0.045em]">
          {total}
          <span className="text-[0.4em] text-muted"> / {results.length * 100}</span>
        </p>
        <p className="m-0 text-[22px] tracking-[3px]" aria-label={text.solved(solved, results.length)}>
          {squares}
        </p>
        <p className="m-0 font-mono text-[13px] text-muted">
          {text.solved(solved, results.length)}
          {best !== undefined ? text.best(best) : ''}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button lead="share" onClick={onShare}>
            {text.share}
          </Button>
          <Button variant="outline" onClick={onAgain} arrow="arrow-right">
            {againLabel}
          </Button>
          <Button variant="ghost" onClick={onMenu}>
            {text.menu}
          </Button>
        </div>
        <p aria-live="polite" className="m-0 min-h-5 font-mono text-[12px] text-faint">
          {shareStatus}
        </p>
      </div>

      <section aria-labelledby="review-title" className="grid gap-4">
        <h2 id="review-title" className="m-0 font-display text-[clamp(22px,2vw,28px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
          {text.learned}
        </h2>
        <ol className="m-0 grid list-none gap-0 border-t border-line p-0">
          {results.map(({ term, result }) => (
            <li key={term.id} className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-8">
              <div className="grid content-start gap-1">
                <span className="text-[17px] font-semibold">
                  <span aria-hidden="true">{squareFor(result)} </span>
                  {term.term}
                </span>
                <span className="font-mono text-[12px] text-faint">{trackName(term.track)}</span>
              </div>
              <p className="m-0 text-[15px] leading-relaxed text-muted">
                {term.explain}{' '}
                {term.link ? (
                  <a href={term.link} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4 hover:text-accent">
                    {text.learnMore}
                  </a>
                ) : null}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
