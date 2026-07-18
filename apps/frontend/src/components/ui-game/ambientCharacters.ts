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
  /**
   * The portion of the sprite that should be visible at peak peek, in
   * image-local coordinates. Use this to show only the head region of
   * a larger sprite — the renderer clips the image to this rectangle
   * via `clip-path: inset(...)` so the body is never visible.
   *
   * If omitted, the full image is shown.
   */
  viewport?: { x: number; y: number; width: number; height: number }
}

/**
 * The default monkey companion. Uses the dedicated 217×240 ambient
 * asset (transparent background), rendered at ~60% scale (130×144)
 * so the peek reads as a subtle accent rather than dominating the
 * screen. No `viewport` is set, so the full body is shown at peak.
 */
export const monkeyCharacter: AmbientCharacter = {
  id: 'monkey',
  src: monkeyAmbient,
  size: { width: 130, height: 144 },
  peekAmount: 50,
  allowedSides: ['left', 'right', 'top', 'bottom'],
}

