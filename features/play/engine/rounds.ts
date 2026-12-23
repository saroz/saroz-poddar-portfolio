import { hashString, mulberry32, shuffle } from './random';
import type { Level, Term } from './types';

export const ROUND_SIZE = 10;
export const DAILY_LEVELS: Level[] = [1, 1, 2, 2, 3];

export type PracticeChoice = { track: string | 'mixed'; level: Level | 'all' };

export function practiceRound(terms: Term[], choice: PracticeChoice, random: () => number): Term[] {
  const pool = terms.filter(
    (t) => (choice.track === 'mixed' || t.track === choice.track) && (choice.level === 'all' || t.level === choice.level),
  );
  return shuffle(pool, random).slice(0, ROUND_SIZE);
}

/** The same five words for everyone on a given UTC date: five different tracks, levels 1,1,2,2,3. */
export function dailyRound(terms: Term[], date: string): Term[] {
  const random = mulberry32(hashString(`dev-scramble:${date}`));
  const tracks = shuffle([...new Set(terms.map((t) => t.track))], random).slice(0, DAILY_LEVELS.length);
  return tracks.map((track, i) => {
    const pool = terms.filter((t) => t.track === track && t.level === DAILY_LEVELS[i]);
    return pool[Math.floor(random() * pool.length)];
  });
}

export const utcDate = (now = new Date()) => now.toISOString().slice(0, 10);
