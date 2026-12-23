import { describe, expect, it } from 'vitest';
import { normalize } from '../engine/board';
import { dailyRound, utcDate } from '../engine/rounds';
import { allTerms, levels, tracks } from './index';

describe('term bank', () => {
  it('has unique ids', () => {
    const ids = allTerms.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(allTerms.map((t) => [t.id, t] as const))('%s plays as 3–10 letters with mixed letters', (_, t) => {
    const word = normalize(t.term);
    expect(word.length).toBeGreaterThanOrEqual(3);
    expect(word.length).toBeLessThanOrEqual(10);
    expect(new Set(word).size).toBeGreaterThan(1);
  });

  it.each(allTerms.map((t) => [t.id, t] as const))('%s has a clue that does not give the answer away', (_, t) => {
    expect(normalize(t.clue)).not.toContain(normalize(t.term));
    expect(t.clue.length).toBeGreaterThan(10);
    expect(t.explain.length).toBeGreaterThan(30);
    if (t.link) expect(t.link).toMatch(/^https:\/\//);
  });

  it('has 8 terms for every track and level', () => {
    for (const track of tracks)
      for (const level of levels)
        expect(allTerms.filter((t) => t.track === track.id && t.level === level.id), `${track.id} L${level.id}`).toHaveLength(8);
  });

  it('builds a full daily round for the next year', () => {
    const start = new Date('2026-10-01T12:00:00Z');
    for (let d = 0; d < 365; d++) {
      const day = new Date(start.getTime() + d * 86_400_000);
      const round = dailyRound(allTerms, utcDate(day));
      expect(round.every(Boolean)).toBe(true);
    }
  });
});
