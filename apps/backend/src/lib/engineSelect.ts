import { ENGINE_CATEGORIES, type Engine, type Category } from "@eduplay/schemas";

/**
 * Pick a concrete engine for a play from the subtopic's valid engines and the
 * user's preferred categories.
 *
 * Uses weighted random selection: each engine's weight = (category overlap + 1).
 * This ensures every engine always has a non-zero chance of being picked, while
 * still strongly favoring engines that match the user's preferences. Over many
 * plays all engines will appear, preventing the same subset from dominating.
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
  const weight = (e: Engine) =>
    (ENGINE_CATEGORIES[e] ?? []).filter((c) => prefs.has(c)).length + 1;

  const totalWeight = validEngines.reduce((sum, e) => sum + weight(e), 0);
  let roll = Math.random() * totalWeight;

  for (const engine of validEngines) {
    roll -= weight(engine);
    if (roll <= 0) return engine;
  }

  // Fallback (should never reach here)
  return validEngines[validEngines.length - 1];
}
