import { useCallback, useMemo, type MouseEvent } from 'react'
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
  /** Optional text label rendered inside the hotspot when unfound.
   *  Used by Hidden Object Challenge to show visible objects in the scene. */
  label?: string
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

/** Simple deterministic hash from a string — drives per-object visual variety. */
function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

interface CamoStyle {
  opacity: number
  rotate: number
  bgAlpha: number
  borderAlpha: number
  textAlpha: number
}

/** Generate deterministic camouflage style for a hotspot. */
function camoFor(id: string): CamoStyle {
  const hash = hashCode(id)
  return {
    opacity: 0.45 + (hash % 35) / 100,
    rotate: ((hash % 17) - 8),
    bgAlpha: 0.06 + (hash % 10) / 100,
    borderAlpha: 0.05 + (hash % 8) / 100,
    textAlpha: 0.65 + (hash % 25) / 100,
  }
}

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

  // Pre-compute camouflage styles for labeled hotspots (stable across renders)
  const camoMap = useMemo(() => {
    const map = new Map<string, CamoStyle>()
    for (const h of hotspots) {
      if (h.label) map.set(h.id, camoFor(h.id))
    }
    return map
  }, [hotspots])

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
        const hasLabel = !!h.label
        const camo = hasLabel ? camoMap.get(h.id) : undefined

        return (
          <button
            key={h.id}
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onHotspotClick(h.id)
            }}
            aria-label={found ? `${h.id} found` : h.label ?? 'Hidden spot'}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
              ${found ? 'rounded-full' : 'rounded-md'}
              ${h.muted ? 'opacity-40' : ''}
              ${!found && hasLabel ? 'cursor-pointer hover:brightness-125 hover:scale-105' : ''}
            `}
            style={{
              left: `${h.x}%`,
              top: `${h.y}%`,
              width: `${w}%`,
              height: `${height}%`,
              ...(!found && camo ? {
                opacity: camo.opacity,
                transform: `translate(-50%, -50%) rotate(${camo.rotate}deg)`,
                background: `rgba(255, 255, 255, ${camo.bgAlpha})`,
                border: `1px solid rgba(255, 255, 255, ${camo.borderAlpha})`,
                boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
              } : {}),
            }}
          >
            {!found && hasLabel && (
              <span
                className="pointer-events-none flex h-full w-full items-center justify-center px-0.5 text-center font-semibold leading-tight sm:px-1"
                style={{
                  fontSize: w > 12 ? '0.7rem' : '0.55rem',
                  color: `rgba(255, 255, 255, ${camo?.textAlpha ?? 0.8})`,
                  textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                }}
              >
                {h.label}
              </span>
            )}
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
