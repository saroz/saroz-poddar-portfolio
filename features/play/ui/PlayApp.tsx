'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/Button';
import { copy } from '@/content/resume';
import { track } from '@/lib/analytics';
import { applyHint, applyMove, inPlace, normalize, par as parOf, scramble } from '../engine/board';
import {
  createProgress,
  loadProgress,
  recordBest,
  recordDaily,
  recordWord,
  saveProgress,
  type Progress,
} from '../engine/progress';
import { dailyRound, practiceRound, utcDate, type PracticeChoice } from '../engine/rounds';
import { squareFor, wordScore } from '../engine/score';
import type { Term, Tile, WordResult } from '../engine/types';
import { allTerms, levelName, trackName } from '../terms';
import { Playing } from './Playing';
import { Setup } from './Setup';
import { Summary } from './Summary';

// Dev Scramble: setup → playing (one word at a time, with a learning card after each) → summary.
// Everything runs in the browser; progress is saved to localStorage when it's available.
// Focus mode fills the window (and uses the Fullscreen API where the browser supports it).

const game = copy.game;

type Mode = 'daily' | 'practice';
type Current = { tiles: Tile[]; par: number; moves: number; hints: number; revealed: boolean };

const startWord = (term: Term): Current => {
  const word = normalize(term.term);
  const tiles = scramble(word, Math.random);
  return { tiles, par: parOf(tiles, word), moves: 0, hints: 0, revealed: false };
};

const resultOf = (c: Current): WordResult => ({ moves: c.moves, par: c.par, hints: c.hints, revealed: c.revealed });

export function PlayApp() {
  const [progress, setProgress] = useState<Progress>(createProgress);
  const [today, setToday] = useState<string | null>(null);
  const [choice, setChoice] = useState<PracticeChoice>({ track: 'mixed', level: 'all' });
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [mode, setMode] = useState<Mode>('practice');
  const [round, setRound] = useState<Term[]>([]);
  const [index, setIndex] = useState(0);
  const [current, setCurrent] = useState<Current | null>(null);
  const [results, setResults] = useState<{ term: Term; result: WordResult }[]>([]);
  const [message, setMessage] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const [focus, setFocus] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Storage and the date only exist in the browser, so they load after hydration.
  useEffect(() => {
    setProgress(loadProgress());
    setToday(utcDate());
  }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((p) => {
      const next = fn(p);
      saveProgress(next);
      return next;
    });
  }, []);

  const term = round[index];
  const word = term ? normalize(term.term) : '';
  const placed = current ? inPlace(current.tiles, word) : 0;
  const solved = !!current && placed === word.length;
  const roundScore = results.reduce((s, r) => s + wordScore(r.result), 0) + (solved && current ? wordScore(resultOf(current)) : 0);

  const begin = (nextMode: Mode, terms: Term[]) => {
    setMode(nextMode);
    setRound(terms);
    setIndex(0);
    setResults([]);
    setCurrent(startWord(terms[0]));
    setShareStatus('');
    setPhase('playing');
    track('game_start', { mode: nextMode });
    setMessage(game.say.word(1, terms.length, terms[0].clue));
    requestAnimationFrame(() => root.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };

  const startDaily = () => today && begin('daily', dailyRound(allTerms, today));
  const startPractice = () => begin('practice', practiceRound(allTerms, choice, Math.random));

  const onSolved = (c: Current) => {
    if (!c.revealed) update((p) => recordWord(p, term.id));
    setMessage(
      c.revealed
        ? game.say.answer(term.term, term.explain)
        : game.say.solved(term.term, wordScore(resultOf(c)), term.explain),
    );
  };

  const move = (from: number, to: number) => {
    if (!current || solved) return;
    const tiles = applyMove(current.tiles, from, to);
    const next = { ...current, tiles, moves: current.moves + 1 };
    setCurrent(next);
    if (inPlace(tiles, word) === word.length) onSolved(next);
    else setMessage(game.say.moved(current.tiles[from].char, to + 1, inPlace(tiles, word), word.length));
  };

  const hint = () => {
    if (!current || solved) return;
    const tiles = applyHint(current.tiles, word);
    const next = { ...current, tiles, hints: current.hints + 1 };
    setCurrent(next);
    if (inPlace(tiles, word) === word.length) onSolved(next);
    else {
      const at = tiles.findIndex((t, i) => t.char === word[i] && current.tiles[i]?.char !== word[i]);
      setMessage(game.say.hint(word[at], at + 1));
    }
  };

  const reveal = () => {
    if (!current || solved) return;
    const next = { ...current, tiles: [...word].map((char, id) => ({ id, char })), revealed: true };
    setCurrent(next);
    onSolved(next);
  };

  const finish = (all: { term: Term; result: WordResult }[]) => {
    const total = all.reduce((s, r) => s + wordScore(r.result), 0);
    if (mode === 'daily' && today) {
      update((p) => recordDaily(p, today, total, all.map((r) => squareFor(r.result)).join('')));
      track('daily_complete', { score: total });
    } else update((p) => recordBest(p, `${choice.track}:${choice.level}`, total));
    setPhase('summary');
    setMessage(game.say.complete(total));
    requestAnimationFrame(() => heading.current?.focus());
  };

  const next = () => {
    if (!current) return;
    const all = [...results, { term, result: resultOf(current) }];
    setResults(all);
    if (index === round.length - 1) {
      setCurrent(null);
      finish(all);
      return;
    }
    setIndex(index + 1);
    setCurrent(startWord(round[index + 1]));
    setMessage(game.say.word(index + 2, round.length, round[index + 1].clue));
  };

  const share = async (text: string) => {
    try {
      if (navigator.share) {
        await navigator.share({ text });
        setShareStatus(game.share.shared);
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareStatus(game.share.copied);
    } catch (error) {
      if ((error as Error)?.name !== 'AbortError') setShareStatus(game.share.failed);
    }
  };

  const shareText = (title: string, score: number, squares: string, count: number) =>
    game.share.text(title, squares, score, count * 100, `${location.origin}${location.pathname}`);

  const shareRound = () => {
    const total = results.reduce((s, r) => s + wordScore(r.result), 0);
    const squares = results.map((r) => squareFor(r.result)).join('');
    void share(shareText(mode === 'daily' ? game.share.daily(today) : practiceTitle, total, squares, results.length));
  };

  const shareDaily = () => {
    const done = today ? progress.daily[today] : undefined;
    if (done) void share(shareText(game.share.daily(today), done.score, done.squares, [...done.squares].length));
  };

  // ---- Focus mode ----
  const toggleFocus = async () => {
    if (focus) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setFocus(false);
      return;
    }
    setFocus(true);
    await root.current?.requestFullscreen?.().catch(() => {
      // Not allowed or unsupported (iPhone Safari): the full-window overlay alone is the focus view.
    });
  };

  useEffect(() => {
    if (!focus) return;
    const onChange = () => {
      if (!document.fullscreenElement) setFocus(false);
    };
    // Browsers usually consume Escape to leave real fullscreen (then fullscreenchange fires); this
    // covers the overlay-only case and any browser that passes the key through.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      setFocus(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('keydown', onKey);
      html.style.overflow = overflow;
    };
  }, [focus]);

  const practiceTitle = game.round.practiceTitle(
    choice.track === 'mixed' ? game.round.mixed : trackName(choice.track),
    choice.level === 'all' ? game.round.allLevels : levelName(choice.level),
  );
  const roundTitle = mode === 'daily' ? game.round.dailyTitle(today) : practiceTitle;

  return (
    <div
      ref={root}
      data-focus={focus ? '' : undefined}
      className={`scroll-mt-6 bg-bg ${
        focus ? 'fixed inset-0 z-[80] overflow-y-auto overscroll-contain px-[var(--pad)] py-6' : 'relative'
      }`}
    >
      <div className={`mx-auto grid w-full gap-10 ${focus ? 'max-w-[1100px] min-h-full content-center' : ''}`}>
        {phase !== 'setup' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p className="m-0 font-mono text-[13px] text-muted">
              {roundTitle}
              {phase === 'playing' ? game.round.progress(index + 1, round.length, roundScore) : ''}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" lead={focus ? 'collapse' : 'expand'} onClick={toggleFocus}>
                {focus ? game.round.exitFocus : game.round.focus}
              </Button>
              {phase === 'playing' ? (
                <Button
                  variant="ghost"
                  size="sm"
                  lead="close"
                  onClick={() => {
                    setPhase('setup');
                    setCurrent(null);
                  }}
                >
                  {game.round.quit}
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        {phase === 'setup' ? (
          <Setup
            progress={progress}
            today={today}
            choice={choice}
            onChoice={setChoice}
            onDaily={startDaily}
            onPractice={startPractice}
            onShareDaily={shareDaily}
          />
        ) : null}

        {phase === 'playing' && term && current ? (
          <Playing
            term={term}
            word={word}
            tiles={current.tiles}
            index={index}
            total={round.length}
            moves={current.moves}
            par={current.par}
            hints={current.hints}
            placed={placed}
            solved={solved}
            revealed={current.revealed}
            wordPoints={wordScore(resultOf(current))}
            focus={focus}
            onMove={move}
            onAnnounce={setMessage}
            onHint={hint}
            onReveal={reveal}
            onNext={next}
          />
        ) : null}

        {phase === 'summary' ? (
          <div>
            <h2 ref={heading} tabIndex={-1} className="sr-only">
              {game.round.results}
            </h2>
            <Summary
              title={roundTitle}
              results={results}
              best={mode === 'practice' ? progress.best[`${choice.track}:${choice.level}`] : undefined}
              shareStatus={shareStatus}
              onShare={shareRound}
              onAgain={mode === 'daily' ? () => setPhase('setup') : startPractice}
              againLabel={mode === 'daily' ? game.round.practiceAgain : game.round.playAgain}
              onMenu={() => setPhase('setup')}
            />
          </div>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}
