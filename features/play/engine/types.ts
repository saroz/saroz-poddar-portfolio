// Shared types for Dev Scramble. The engine is plain TypeScript with no React, so it can be tested
// on its own and moved to another app unchanged.

export type Level = 1 | 2 | 3;

export type Term = {
  /** Stable id, e.g. "react-suspense". Saved in progress, so never rename one. */
  id: string;
  track: string;
  level: Level;
  /** How the term is written, e.g. "Event loop". The board plays normalize(term). */
  term: string;
  /** Shown while playing. Must not contain the answer. */
  clue: string;
  /** Shown after solving: what it is, in one or two plain sentences. */
  explain: string;
  /** Official documentation only. */
  link?: string;
};

export type Track = { id: string; name: string; blurb: string };

export type Tile = { id: number; char: string };

/** What happened on one word; drives the score and the share square. */
export type WordResult = { moves: number; par: number; hints: number; revealed: boolean };
