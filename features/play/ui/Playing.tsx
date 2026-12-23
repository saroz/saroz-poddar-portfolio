import { Button } from '@/components/Button';
import { copy } from '@/content/resume';
import { hintLimit } from '../engine/board';
import type { Term, Tile } from '../engine/types';
import { levelName, trackName } from '../terms';
import { Board } from './Board';

type Props = {
  term: Term;
  word: string;
  tiles: Tile[];
  index: number;
  total: number;
  moves: number;
  par: number;
  hints: number;
  placed: number;
  solved: boolean;
  revealed: boolean;
  wordPoints: number;
  focus: boolean;
  onMove: (from: number, to: number) => void;
  onAnnounce: (message: string) => void;
  onHint: () => void;
  onReveal: () => void;
  onNext: () => void;
};

const text = copy.game.playing;

export function Playing(props: Props) {
  const { term, word, tiles, index, total, moves, par, hints, placed, solved, revealed, wordPoints, focus } = props;
  const hintsLeft = hintLimit(word) - hints;
  const last = index === total - 1;

  return (
    <div className="grid justify-items-center gap-8 text-center">
      <div className="grid justify-items-center gap-3">
        <p className="m-0 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">
          {text.meta(trackName(term.track), levelName(term.level), word.length)}
        </p>
        <p className="m-0 max-w-[40ch] text-[clamp(18px,1.6vw,22px)] leading-snug text-ink">{term.clue}</p>
      </div>

      <Board
        tiles={tiles}
        word={word}
        onMove={props.onMove}
        onAnnounce={props.onAnnounce}
        solved={solved}
        roundKey={term.id}
        size={focus ? 'lg' : 'md'}
        label={text.boardLabel(word.length, term.clue)}
      />

      {solved ? (
        <article aria-labelledby="word-card-title" className="grid w-full max-w-[640px] gap-4 rounded-[6px] border border-line bg-surface p-6 text-left sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="word-card-title" className="m-0 font-display text-[clamp(24px,2.2vw,32px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
              {term.term}
            </h2>
            <span className="font-mono text-[13px] text-muted">
              {revealed ? text.revealed : text.scored(wordPoints, moves, par, hints)}
            </span>
          </div>
          <p className="m-0 text-[16px] leading-relaxed text-ink">{term.explain}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button onClick={props.onNext} arrow="arrow-right">
              {last ? text.seeResults : text.nextWord}
            </Button>
            {term.link ? (
              <Button variant="ghost" href={term.link} external arrow="arrow-up-right">
                {text.learnMore}
              </Button>
            ) : null}
          </div>
        </article>
      ) : (
        <div className="grid justify-items-center gap-5">
          <p className="m-0 font-mono text-[13px] text-muted">
            {text.status(moves, par, placed, word.length)}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={props.onHint} lead="hint" disabled={hintsLeft <= 0}>
              {text.hint(hintsLeft)}
            </Button>
            <Button variant="ghost" onClick={props.onReveal}>
              {text.reveal}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
