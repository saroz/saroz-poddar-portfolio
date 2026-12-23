// Progress lives in localStorage on the player's device only. Every access is guarded: private
// windows and blocked storage simply mean nothing is remembered.

export type Progress = {
  learned: string[];
  best: Record<string, number>;
  daily: Record<string, { score: number; squares: string }>;
  streak: { last: string; count: number };
};

type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void };

const KEY = 'sp-play-v1';

export const createProgress = (): Progress => ({ learned: [], best: {}, daily: {}, streak: { last: '', count: 0 } });

// Reading globalThis.localStorage can itself throw (blocked site data), so it happens inside the try.
const browserStore = (): Store | undefined => globalThis.localStorage;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

// Saved data can be edited by hand or come from an older version, so each field is checked and a
// wrong one falls back to its empty value instead of breaking the game.
export function loadProgress(store?: Store): Progress {
  const fresh = createProgress();
  try {
    const raw = (store ?? browserStore())?.getItem(KEY);
    const saved: unknown = raw ? JSON.parse(raw) : null;
    if (!isRecord(saved)) return fresh;
    const { learned, best, daily, streak } = saved;
    return {
      learned: Array.isArray(learned) ? learned.filter((id): id is string => typeof id === 'string') : fresh.learned,
      best: isRecord(best)
        ? Object.fromEntries(Object.entries(best).filter((e): e is [string, number] => typeof e[1] === 'number'))
        : fresh.best,
      daily: isRecord(daily)
        ? Object.fromEntries(
            Object.entries(daily).filter(
              (e): e is [string, Progress['daily'][string]] =>
                isRecord(e[1]) && typeof e[1].score === 'number' && typeof e[1].squares === 'string',
            ),
          )
        : fresh.daily,
      streak:
        isRecord(streak) && typeof streak.last === 'string' && typeof streak.count === 'number'
          ? { last: streak.last, count: streak.count }
          : fresh.streak,
    };
  } catch {
    return fresh;
  }
}

export function saveProgress(progress: Progress, store?: Store) {
  try {
    (store ?? browserStore())?.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage blocked or full: keep playing without saving.
  }
}

export const recordWord = (p: Progress, termId: string): Progress =>
  p.learned.includes(termId) ? p : { ...p, learned: [...p.learned, termId] };

export const recordBest = (p: Progress, key: string, score: number): Progress =>
  score > (p.best[key] ?? -1) ? { ...p, best: { ...p.best, [key]: score } } : p;

const dayBefore = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

export function recordDaily(p: Progress, date: string, score: number, squares: string): Progress {
  const count = p.streak.last === date ? p.streak.count : p.streak.last === dayBefore(date) ? p.streak.count + 1 : 1;
  return { ...p, daily: { ...p.daily, [date]: { score, squares } }, streak: { last: date, count } };
}
