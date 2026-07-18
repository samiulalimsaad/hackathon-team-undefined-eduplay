import { ENGINE_CATEGORIES, type Engine, type Category } from "@eduplay/schemas";

/**
 * Pick a concrete engine for a play from the subtopic's valid engines and the
 * user's preferred categories.
 *
 * - Candidates = valid engines whose categories intersect the user's preferences.
 * - No match (user picked none, or none overlap) -> fall back to all valid engines.
 * - Among candidates, prefer higher category-overlap; ties broken by random
 *   selection for variety across plays.
 *
 * Pure and side-effect free.
 */
export function selectEngine(
  validEngines: Engine[],
  preferredCategories: Category[],
  _seed = 0,
): Engine {
  if (validEngines.length === 0) {
    throw new Error("selectEngine: no valid engines for subtopic");
  }

  const prefs = new Set(preferredCategories);
  const overlap = (e: Engine) =>
    (ENGINE_CATEGORIES[e] ?? []).filter((c) => prefs.has(c)).length;

  const matched = validEngines.filter((e) => overlap(e) > 0);
  const pool = matched.length > 0 ? matched : validEngines;

  const maxOverlap = Math.max(...pool.map(overlap));
  const best = pool.filter((e) => overlap(e) === maxOverlap);

  // Random selection among candidates for variety
  return best[Math.floor(Math.random() * best.length)];
}
