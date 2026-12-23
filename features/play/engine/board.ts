import { shuffle } from './random';
import type { Tile } from './types';

// The board is a row of letter tiles. A move takes one tile out and inserts it elsewhere.

export const normalize = (term: string) => term.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const toTiles = (word: string): Tile[] => [...word].map((char, id) => ({ id, char }));

export const inPlace = (tiles: Tile[], word: string) => tiles.filter((t, i) => t.char === word[i]).length;

export const isSolved = (tiles: Tile[], word: string) => inPlace(tiles, word) === word.length;

export function applyMove(tiles: Tile[], from: number, to: number): Tile[] {
  const next = [...tiles];
  const [tile] = next.splice(from, 1);
  next.splice(to, 0, tile);
  return next;
}

/**
 * Fewest insert moves that solve the board: tiles already in relative order (the longest increasing
 * run of target positions) stay put, every other tile moves once. Repeated letters are matched to
 * their target slots in order, which never shortens that run.
 */
export function par(tiles: Tile[], word: string): number {
  const slots = new Map<string, number[]>();
  [...word].forEach((ch, i) => slots.set(ch, [...(slots.get(ch) ?? []), i]));
  const targets = tiles.map((t) => slots.get(t.char)!.shift()!);
  // Patience sorting: tails[k] is the smallest tail of an increasing run of length k + 1.
  const tails: number[] = [];
  for (const x of targets) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  return tiles.length - tails.length;
}

/** Shuffle until at most one letter starts in place and the word needs real work. */
export function scramble(word: string, random: () => number): Tile[] {
  const base = toTiles(word);
  const minPar = word.length > 3 ? 2 : 1;
  for (let attempt = 0; attempt < 500; attempt++) {
    const tiles = shuffle(base, random);
    if (inPlace(tiles, word) <= 1 && par(tiles, word) >= minPar) return tiles;
  }
  // Only a word made of one repeated letter gets here; the term bank test rules those out.
  return [...base.slice(1), base[0]];
}

/** Hint: bring the right letter to the first wrong position. */
export function applyHint(tiles: Tile[], word: string): Tile[] {
  const at = tiles.findIndex((t, i) => t.char !== word[i]);
  if (at < 0) return tiles;
  const from = tiles.findIndex((t, i) => i > at && t.char === word[at]);
  return applyMove(tiles, from, at);
}

export const hintLimit = (word: string) => Math.max(1, Math.floor(word.length / 3));
