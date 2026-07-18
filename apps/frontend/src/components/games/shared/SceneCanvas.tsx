import { useCallback, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ParticleBurst } from '../../ui-game'
import { useReducedMotion } from '../../../hooks/useReducedMotion'

export interface SceneHotspot {
  id: string
  /** Percentage (0-100) from the scene's left edge, at the hotspot's center. */
  x: number
  /** Percentage (0-100) from the scene's top edge, at the hotspot's center. */
  y: number
  /** Percentage width (0-100) of the tap target. Defaults to a small point (6). */
  width?: number
  /** Percentage height (0-100) of the tap target. Defaults to a small point (6). */
  height?: number
  /** Render dimmed (e.g. "not your turn yet") without disabling the click — the
   * caller decides how to react when a muted hotspot is tapped. */
  muted?: boolean
}

interface SceneCanvasProps {
  /** CSS `background` shorthand value — a color or gradient string (no real image asset pipeline yet). */
  background: string
  hotspots: SceneHotspot[]
  /** Ids currently found — rendered with the reveal animation and stay visible. */
  foundIds: ReadonlySet<string>
  onHotspotClick: (id: string) => void
  /** Fired when the player clicks the scene background but misses every hotspot. */
  onMiss?: () => void
  /** Disable every hotspot (e.g. after time-up or completion). */
  disabled?: boolean
  className?: string
}

const DEFAULT_SIZE = 6

/**
 * Shared scene primitive: a percentage-positioned hotspot layer over a CSS
 * background, with click/tap detection and a reveal animation on find. Used
 * by Treasure Hunt and Hidden Object Challenge; Maze Explorer renders its own
 * grid instead (a discrete grid, not a continuous scene). Purely
 * presentational — callers own all game state and decide what "found" or
 * "miss" means for their engine.
 */
export function SceneCanvas({
  background,
  hotspots,
  foundIds,
  onHotspotClick,
  onMiss,
  disabled = false,
  className,
}: SceneCanvasProps) {
  const reducedMotion = useReducedMotion()

  const handleSceneClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!disabled && e.target === e.currentTarget) onMiss?.()
    },
    [disabled, onMiss],
  )

  return (
    <div
      onClick={handleSceneClick}
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-wood-border/30 ${className ?? ''}`}
      style={{ background }}
      role="group"
      aria-label="Scene"
    >
      {hotspots.map((h) => {
        const found = foundIds.has(h.id)
        const w = h.width ?? DEFAULT_SIZE
        const height = h.height ?? DEFAULT_SIZE
        return (
          <button
            key={h.id}
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onHotspotClick(h.id)
            }}
            aria-label={found ? `${h.id} found` : 'Hidden spot'}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${h.muted ? 'opacity-40' : 'opacity-100'}`}
            style={{
              left: `${h.x}%`,
              top: `${h.y}%`,
              width: `${w}%`,
              height: `${height}%`,
            }}
          >
            <AnimatePresence>
              {found && (
                <motion.div
                  initial={reducedMotion ? undefined : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-gold bg-gold/25 shadow-[0_0_16px_rgba(255,215,0,0.6)]"
                >
                  <span aria-hidden="true" className="text-lg">✔️</span>
                  <div className="absolute inset-0">
                    <ParticleBurst active={found} count={10} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        )
      })}
    </div>
  )
}

export default SceneCanvas
