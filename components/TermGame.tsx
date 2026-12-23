'use client';

import { useEffect, useRef, useState } from 'react';
import { copy } from '@/content/resume';
import { applyMove, inPlace, normalize, scramble, toTiles } from '@/features/play/engine/board';
import { loadProgress, recordWord, saveProgress } from '@/features/play/engine/progress';
import type { Term, Tile } from '@/features/play/engine/types';
import { Board } from '@/features/play/ui/Board';
import { Band } from './Band';
import { Button } from './Button';
import { PixelBand } from './PixelBand';

// A one-word taster of Dev Scramble (/play/) on the home page. Every visit picks a random term
// the visitor has not solved yet. Solved terms are saved in the same localStorage progress the
// full game uses, so they never come back until the site's data is cleared.

const maxLetters = 9; // the longest word the board fits on a phone
const text = copy.termGame;
const plural = text.moves;
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

type Game = { term: Term; word: string; track: string };

export function TermGame() {
  // 'loading' until the term bank (a separate chunk) arrives; 'empty' once every term is solved.
  const [state, setState] = useState<'loading' | 'ready' | 'empty'>('loading');
  const [game, setGame] = useState<Game | null>(null);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [moves, setMoves] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const [message, setMessage] = useState('');
  const [round, setRound] = useState(0);
  const bank = useRef<{ terms: Term[]; trackName: (id: string) => string } | null>(null);

  const deal = (skipId?: string) => {
    if (!bank.current) return;
    const learned = new Set(loadProgress().learned);
    const open = bank.current.terms.filter((t) => !learned.has(t.id) && t.id !== skipId);
    if (open.length === 0) {
      setState('empty');
      return;
    }
    const term = pick(open);
    const word = normalize(term.term);
    setGame({ term, word, track: bank.current.trackName(term.track) });
    setTiles(scramble(word, Math.random));
    setMoves(0);
    setGaveUp(false);
    setRound((r) => r + 1);
    setMessage(text.sayNew(word.length, term.clue));
    setState('ready');
  };

  useEffect(() => {
    let cancelled = false;
    import('@/features/play/terms').then(({ allTerms, trackName }) => {
      if (cancelled) return;
      const terms = allTerms.filter((t) => {
        const length = normalize(t.term).length;
        return length >= 4 && length <= maxLetters;
      });
      bank.current = { terms, trackName };
      deal();
    });
    return () => {
      cancelled = true;
    };
    // deal only reads refs and setters, so it is safe to run once on mount.
  }, []);

  const word = game?.word ?? '';
  const placed = inPlace(tiles, word);
  const solved = state === 'ready' && placed === word.length;

  const move = (from: number, to: number) => {
    if (!game) return;
    const next = applyMove(tiles, from, to);
    const nowPlaced = inPlace(next, word);
    setTiles(next);
    setMoves((m) => m + 1);
    if (nowPlaced === word.length) {
      saveProgress(recordWord(loadProgress(), game.term.id));
      setMessage(text.saySolved(game.term.term, plural(moves + 1), game.term.explain));
    } else {
      setMessage(text.sayMoved(tiles[from].char, to + 1, nowPlaced, word.length));
    }
  };

  const reveal = () => {
    if (!game) return;
    setTiles(toTiles(word));
    setGaveUp(true);
    setMessage(text.sayRevealed(game.term.term, game.term.explain));
  };

  return (
    <Band id="play" label={text.label} title={text.title} intro={text.intro}>
      <div className="pad grid min-h-[420px] content-center justify-items-center gap-10 py-14 lg:py-20">
        {state === 'loading' ? <p className="m-0 text-muted">{text.loading}</p> : null}

        {state === 'empty' ? (
          <div className="grid justify-items-center gap-5 text-center">
            <p className="m-0 font-display text-[clamp(26px,2.6vw,40px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
              {text.allSolved}
            </p>
            <Button href="/play/" arrow="arrow-right">
              {text.playFull}
            </Button>
          </div>
        ) : null}

        {state === 'ready' && game ? (
          <>
            <p className="m-0 max-w-[36rem] text-center text-[17px]">
              <span className="block text-[13px] text-muted">{game.track}</span>
              {game.term.clue}
            </p>

            <Board tiles={tiles} word={word} onMove={move} onAnnounce={setMessage} solved={solved} roundKey={`term-${round}`} />

            <div className="grid min-h-[132px] content-start justify-items-center gap-5 text-center">
              <p className="m-0 font-mono text-[13px] text-muted">
                {solved
                  ? gaveUp
                    ? text.itWas(game.term.term)
                    : text.solvedIn(game.term.term, plural(moves))
                  : text.status(plural(moves), placed, word.length)}
              </p>
              {solved ? <p className="m-0 max-w-[36rem] text-muted">{game.term.explain}</p> : null}
              <div className="flex flex-wrap justify-center gap-3">
                {solved ? (
                  <Button onClick={() => deal(game.term.id)} arrow="arrow-right">
                    {text.next}
                  </Button>
                ) : (
                  <Button variant="outline" onClick={reveal}>
                    {text.reveal}
                  </Button>
                )}
                <Button variant="red" href="/play/" arrow="arrow-up-right">
                  {text.fullGame}
                </Button>
              </div>
            </div>
          </>
        ) : null}

        <p aria-live="polite" className="sr-only">
          {message}
        </p>
      </div>
      <PixelBand at="bottom" />
    </Band>
  );
}
