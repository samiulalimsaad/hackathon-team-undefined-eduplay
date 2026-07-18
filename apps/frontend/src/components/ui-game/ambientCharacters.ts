import monkeyAmbient from '../../assets/image/monkey-ambient.webp'

/** Which screen edge the character can spawn from. */
export type Side = 'left' | 'right' | 'top' | 'bottom'

/** Stable identifier for a registered ambient character. */
export type CharacterId = 'monkey' | (string & {})

/**
 * Definition of an ambient companion. The engine treats these as opaque
 * data — adding a new character is just a new entry in the registry, no
 * engine changes required.
 */
export interface AmbientCharacter {
  id: CharacterId
  /** Image URL (Vite-handled static import or public path). */
  src: string
  /** Rendered size in pixels. Used for off-screen transform math. */
  size: { width: number; height: number }
  /** Pixels revealed at peak peek. Defaults to ~35% of the longer side. */
  peekAmount?: number
  /** Edges this character is allowed to spawn from. Defaults to all four. */
  allowedSides?: ReadonlyArray<Side>
}

/**
 * The default monkey companion. Uses the dedicated 217×240 ambient
 * asset (transparent background) for the peek. To use a different
 * image, just change `src` and adjust `size` + `peekAmount`.
 */
export const monkeyCharacter: AmbientCharacter = {
  id: 'monkey',
  src: monkeyAmbient,
  size: { width: 217, height: 240 },
  peekAmount: 84,
  allowedSides: ['left', 'right', 'top', 'bottom'],
}

