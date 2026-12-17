// Saved progress: localStorage keeps the best grade and medals per level,
// plus the coin purse. Wrapped, because a hosted page may forbid storage.
const KEY = 'inkpaw-harbour-v1';

const empty = () => ({ best: {}, medals: {}, purse: 0, seen: {} });

let cache = null;

export function loadSave() {
  if (cache) return cache;
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    cache = raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    cache = empty();
  }
  return cache;
}

export function persist(save) {
  cache = save;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage refused: progress lives for this session only.
  }
}

const ORDER = { C: 0, B: 1, A: 2, S: 3 };

export function recordLevel(save, index, grade, medals, take) {
  const prev = save.best[index];
  if (!prev || ORDER[grade] > ORDER[prev]) save.best[index] = grade;
  save.medals[index] = Math.max(save.medals[index] ?? 0, medals);
  save.seen[index] = true;
  save.purse += take;
  persist(save);
}

export function totalMedals(save) {
  return Object.values(save.medals).reduce((a, b) => a + b, 0);
}
