/**
 * Deterministic pseudo-random in [0, 1) from an integer seed. Used instead of
 * `Math.random()` for particle layout generated inside `useMemo` — React's
 * purity rules flag `Math.random` (non-deterministic) even there, whereas
 * `Math.sin` is a pure function of its input.
 */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}
