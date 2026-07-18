import type { MonkeyBehavior } from './types'

/**
 * Weighted random selection of a behavior.
 * Avoids repeating the same behavior consecutively.
 */
export function chooseBehavior(
  weights: Record<MonkeyBehavior, number>,
  lastBehavior: string | null,
): MonkeyBehavior {
  const entries = Object.entries(weights) as [MonkeyBehavior, number][]

  // Filter out the last behavior to avoid repetition
  const filtered = lastBehavior
    ? entries.filter(([b]) => b !== lastBehavior)
    : entries

  const fallback = entries // if filtering removes everything (shouldn't happen)
  const pool = filtered.length > 0 ? filtered : fallback

  const totalWeight = pool.reduce((sum, [, w]) => sum + w, 0)
  let roll = Math.random() * totalWeight

  for (const [behavior, weight] of pool) {
    roll -= weight
    if (roll <= 0) return behavior
  }

  // Fallback (should never reach here)
  return pool[pool.length - 1]![0]
}

/**
 * Map a behavior to its corresponding sprite image key.
 * The sprite key is used to select the correct image file.
 */
export function getSpriteForBehavior(
  behavior: MonkeyBehavior | undefined,
): string {
  switch (behavior) {
    case 'blink':
      return 'blink'
    case 'wave':
      return 'wave'
    case 'scratch':
      return 'scratch'
    case 'tiltHead':
      return 'tilt'
    case 'startled':
      return 'startled'
    case 'curious':
      return 'curious'
    case 'lookAround':
    case 'shake':
    default:
      return 'idle'
  }
}
