import { normalize } from '../engine/board';
import type { Level, Term } from '../engine/types';

type Entry = [level: Level, term: string, clue: string, explain: string, link?: string];

/** Builds a track's terms from compact rows. Ids are "<track>-<word>", so keep words unique per track. */
export const defineTerms = (track: string, rows: Entry[]): Term[] =>
  rows.map(([level, term, clue, explain, link]) => ({
    id: `${track}-${normalize(term).toLowerCase()}`,
    track,
    level,
    term,
    clue,
    explain,
    link,
  }));
