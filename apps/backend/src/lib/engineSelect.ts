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
 * If `activeEngineIds` is provided, `validEngines` is intersected with it inside
 * this function so callers cannot accidentally hand off a disabled engine. A
 * disabled engine slipping through would never reach the renderer (the AI
 * prompt + Zod schema are per-engine), but failing fast here keeps selection
 * deterministic and prevents wasted AI calls on engines that are off.
 *
 * Pure and side-effect free.
 */
export function selectEngine(
  validEngines: Engine[],
  preferredCategories: Category[],
  _seed = 0,
  activeEngineIds?: ReadonlySet<Engine>,
): Engine {
  const pool = activeEngineIds
    ? validEngines.filter((e) => activeEngineIds.has(e))
    : validEngines;

  if (pool.length === 0) {
    throw new Error(
      activeEngineIds
        ? "selectEngine: no active engines available for subtopic"
        : "selectEngine: no valid engines for subtopic",
    );
  }

  const prefs = new Set(preferredCategories);
  const weight = (e: Engine) =>
    (ENGINE_CATEGORIES[e] ?? []).filter((c) => prefs.has(c)).length + 1;

  const totalWeight = pool.reduce((sum, e) => sum + weight(e), 0);
  let roll = Math.random() * totalWeight;

  for (const engine of pool) {
    roll -= weight(engine);
    if (roll <= 0) return engine;
  }

  // Fallback (should never reach here)
  return pool[pool.length - 1];
}
