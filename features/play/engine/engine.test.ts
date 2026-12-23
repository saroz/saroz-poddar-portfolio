import { describe, expect, it } from 'vitest';
import { applyHint, applyMove, isSolved, normalize, par, scramble, toTiles } from './board';
import { createProgress, loadProgress, recordDaily, recordWord, saveProgress } from './progress';
import { mulberry32 } from './random';
import { dailyRound, practiceRound, utcDate } from './rounds';
import { squareFor, wordScore } from './score';
import type { Term } from './types';

const letters = (tiles: { char: string }[]) => tiles.map((t) => t.char).join('');

describe('normalize', () => {
  it('uppercases and strips spaces and punctuation', () => {
    expect(normalize('Event loop')).toBe('EVENTLOOP');
    expect(normalize('One-on-one')).toBe('ONEONONE');
    expect(normalize('React 19')).toBe('REACT19');
  });
});

describe('par', () => {
  it('is zero for a solved word', () => {
    expect(par(toTiles('REACT'), 'REACT')).toBe(0);
  });
  it('counts the fewest insert moves (n - LIS)', () => {
    // TCREA: R, E, A are already in order; T and C each need one move.
    expect(par(toTiles('TCREA'), 'REACT')).toBe(2);
    expect(par(toTiles('EACTR'), 'REACT')).toBe(1);
  });
  it('handles repeated letters optimally', () => {
    // MANAGER with the two As swapped is still solved
    expect(par(toTiles('MANAGER'), 'MANAGER')).toBe(0);
    expect(par(toTiles('AMNAGER'), 'MANAGER')).toBe(1);
  });
});

describe('scramble', () => {
  it('keeps at most one letter in place, needs at least 2 moves, and keeps the letters', () => {
    const rand = mulberry32(42);
    for (const word of ['MANAGER', 'FRONTEND', 'ARCHITECT', 'DOM', 'RAG', 'EVENTLOOP']) {
      for (let k = 0; k < 30; k++) {
        const tiles = scramble(word, rand);
        expect([...letters(tiles)].sort().join('')).toBe([...word].sort().join(''));
        expect(isSolved(tiles, word)).toBe(false);
        expect(tiles.filter((t, i) => t.char === word[i]).length).toBeLessThanOrEqual(1);
        expect(par(tiles, word)).toBeGreaterThanOrEqual(word.length > 3 ? 2 : 1);
      }
    }
  });
});

describe('moves and hints', () => {
  it('applyMove inserts a tile at the target index', () => {
    expect(letters(applyMove(toTiles('ABCDE'), 0, 3))).toBe('BCDAE');
    expect(letters(applyMove(toTiles('ABCDE'), 4, 1))).toBe('AEBCD');
  });
  it('applyHint fixes the first wrong position', () => {
    const next = applyHint(toTiles('EACTR'), 'REACT');
    expect(letters(next)[0]).toBe('R');
    expect(letters(applyHint(toTiles('RAECT'), 'REACT'))).toBe('REACT');
  });
});

describe('score', () => {
  it('rewards par play and charges for extra moves and hints', () => {
    expect(wordScore({ moves: 3, par: 3, hints: 0, revealed: false })).toBe(100);
    expect(wordScore({ moves: 5, par: 3, hints: 0, revealed: false })).toBe(80);
    expect(wordScore({ moves: 30, par: 3, hints: 0, revealed: false })).toBe(50);
    expect(wordScore({ moves: 30, par: 3, hints: 3, revealed: false })).toBe(10);
    expect(wordScore({ moves: 1, par: 3, hints: 1, revealed: false })).toBe(75);
    expect(wordScore({ moves: 9, par: 3, hints: 0, revealed: true })).toBe(0);
  });
  it('maps results to share squares', () => {
    expect(squareFor({ moves: 2, par: 2, hints: 0, revealed: false })).toBe('🟩');
    expect(squareFor({ moves: 4, par: 2, hints: 0, revealed: false })).toBe('🟨');
    expect(squareFor({ moves: 2, par: 2, hints: 1, revealed: false })).toBe('🟨');
    expect(squareFor({ moves: 2, par: 2, hints: 0, revealed: true })).toBe('⬛');
  });
});

const bank: Term[] = ['a', 'b', 'c', 'd', 'e', 'f'].flatMap((track) =>
  ([1, 2, 3] as const).flatMap((level) =>
    Array.from({ length: 8 }, (_, i) => ({
      id: `${track}-${level}-${i}`,
      track,
      level,
      term: `${track}word${level}${i}`.slice(0, 10),
      clue: 'clue',
      explain: 'explain',
    })),
  ),
);

describe('rounds', () => {
  it('practice rounds filter by track and level, with no repeats', () => {
    const round = practiceRound(bank, { track: 'a', level: 2 }, mulberry32(1));
    expect(round).toHaveLength(8);
    expect(new Set(round.map((t) => t.id)).size).toBe(8);
    expect(round.every((t) => t.track === 'a' && t.level === 2)).toBe(true);
    expect(practiceRound(bank, { track: 'mixed', level: 'all' }, mulberry32(1))).toHaveLength(10);
  });
  it('daily rounds are deterministic per date and span five tracks at levels 1,1,2,2,3', () => {
    const one = dailyRound(bank, '2026-10-01');
    expect(dailyRound(bank, '2026-10-01').map((t) => t.id)).toEqual(one.map((t) => t.id));
    expect(dailyRound(bank, '2026-10-02').map((t) => t.id)).not.toEqual(one.map((t) => t.id));
    expect(new Set(one.map((t) => t.track)).size).toBe(5);
    expect(one.map((t) => t.level)).toEqual([1, 1, 2, 2, 3]);
  });
  it('utcDate formats as YYYY-MM-DD in UTC', () => {
    expect(utcDate(new Date('2026-10-01T23:30:00-05:00'))).toBe('2026-10-02');
  });
});

describe('progress', () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };
  it('round-trips through storage', () => {
    const store = memory();
    let p = recordWord(createProgress(), 'react-1-0');
    p = recordDaily(p, '2026-10-01', 320, '🟩🟨');
    saveProgress(p, store);
    expect(loadProgress(store)).toEqual(p);
  });
  it('counts consecutive daily days and resets after a gap', () => {
    let p = recordDaily(createProgress(), '2026-10-01', 100, '🟩');
    p = recordDaily(p, '2026-10-02', 100, '🟩');
    expect(p.streak.count).toBe(2);
    p = recordDaily(p, '2026-10-04', 100, '🟩');
    expect(p.streak.count).toBe(1);
  });
  it('survives broken or missing storage', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(loadProgress(broken)).toEqual(createProgress());
    expect(() => saveProgress(createProgress(), broken)).not.toThrow();
    expect(loadProgress({ getItem: () => '{not json', setItem: () => {} })).toEqual(createProgress());
  });
  it('drops saved fields of the wrong shape and keeps the valid ones', () => {
    const saved = (value: unknown) => ({ getItem: () => JSON.stringify(value), setItem: () => {} });
    expect(loadProgress(saved('text'))).toEqual(createProgress());
    expect(loadProgress(saved({ learned: 'react-jsx', best: null, daily: [], streak: 3 }))).toEqual(createProgress());
    expect(
      loadProgress(
        saved({
          learned: ['react-jsx', 7],
          best: { 'mixed:all': 400, 'react:1': 'high' },
          daily: { '2026-10-01': { score: 100, squares: '🟩' }, '2026-10-02': { score: '100' } },
          streak: { last: '2026-10-01', count: 1 },
        }),
      ),
    ).toEqual({
      learned: ['react-jsx'],
      best: { 'mixed:all': 400 },
      daily: { '2026-10-01': { score: 100, squares: '🟩' } },
      streak: { last: '2026-10-01', count: 1 },
    });
  });
});
