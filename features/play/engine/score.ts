import type { WordResult } from './types';

// 100 for a word solved in par; -10 per extra move (at most -50) and -25 per hint; never below 10.
// Showing the answer scores 0.
export function wordScore({ moves, par, hints, revealed }: WordResult) {
  if (revealed) return 0;
  const extra = Math.min(50, Math.max(0, moves - par) * 10);
  return Math.max(10, 100 - extra - hints * 25);
}

export function squareFor({ moves, par, hints, revealed }: WordResult) {
  if (revealed) return '⬛';
  return moves <= par && hints === 0 ? '🟩' : '🟨';
}
