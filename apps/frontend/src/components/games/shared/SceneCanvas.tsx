import { useCallback, useMemo, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ParticleBurst } from '../../ui-game'
import { useReducedMotion } from '../../../hooks/useReducedMotion'

export interface SceneHotspot {
  id: string
  x: number
  y: number
  width?: number
  height?: number
  muted?: boolean
  label?: string
  /** When true, the hotspot is currently clickable. The canvas renders a
   *  soft white "breathing" ring on tappable spots so the player can see
   *  where the interaction is. Required for TreasureHunt-style games
   *  where hotspots carry no label. */
  tappable?: boolean
}

export type SceneTheme = 'corkboard' | 'desk' | 'workshop' | 'shelf' | 'chalkboard'

interface SceneCanvasProps {
  background: string
  hotspots: SceneHotspot[]
  foundIds: ReadonlySet<string>
  onHotspotClick: (id: string) => void
  onMiss?: () => void
  disabled?: boolean
  className?: string
  sceneTheme?: SceneTheme
  /** When set, that hotspot is rendered with a pulsing gold ring + sparkle so the
   *  player can find it. Used by TreasureHunt to visually mark the hinted target. */
  highlightedHotspotId?: string
}

const DEFAULT_SIZE = 6

/** Deterministic hash from string — drives per-object variety. */
function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

/** Container visual type — each gets a distinct physical appearance. */
type ContainerType = 'paper' | 'tag' | 'sticker' | 'sign' | 'badge'
const CONTAINER_TYPES: ContainerType[] = ['paper', 'tag', 'sticker', 'sign', 'badge']

function containerFor(id: string): ContainerType {
  return CONTAINER_TYPES[hashCode(id) % CONTAINER_TYPES.length]
}

/** Theme-specific overlay CSS for the scene background. */
const THEME_OVERLAYS: Record<SceneTheme, string> = {
  corkboard: 'repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(0,0,0,0.03) 4px, rgba(0,0,0,0.03) 5px), repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(0,0,0,0.03) 4px, rgba(0,0,0,0.03) 5px)',
  desk: 'repeating-linear-gradient(90deg, transparent, transparent 8px, rgba(139,105,20,0.06) 8px, rgba(139,105,20,0.06) 9px)',
  workshop: 'repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(255,255,255,0.02) 6px, rgba(255,255,255,0.02) 7px)',
  shelf: 'repeating-linear-gradient(90deg, transparent, transparent 12px, rgba(0,0,0,0.04) 12px, rgba(0,0,0,0.04) 13px)',
  chalkboard: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.015) 2px, rgba(255,255,255,0.015) 3px)',
}

/**
 * Shared scene primitive with physical item rendering.
 * Used by Treasure Hunt (invisible hotspots) and Hidden Object Challenge
 * (visible labeled cards on a themed surface).
 */
export function SceneCanvas({
  background,
  hotspots,
  foundIds,
  onHotspotClick,
  onMiss,
  disabled = false,
  className,
  sceneTheme,
  highlightedHotspotId,
}: SceneCanvasProps) {
  const reducedMotion = useReducedMotion()

  const handleSceneClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!disabled && e.target === e.currentTarget) onMiss?.()
    },
    [disabled, onMiss],
  )

  // Pre-compute per-object styles (stable across renders)
  const objectStyles = useMemo(() => {
    const map = new Map<string, { rotation: number; container: ContainerType }>()
    for (const h of hotspots) {
      if (h.label) {
        const hash = hashCode(h.id)
        map.set(h.id, {
          rotation: (hash % 25) - 12, // -12 to +12 degrees
          container: containerFor(h.id),
        })
      }
    }
    return map
  }, [hotspots])

  const themeOverlay = sceneTheme ? THEME_OVERLAYS[sceneTheme] : undefined

  return (
    <div
      onClick={handleSceneClick}
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl ${className ?? ''}`}
      style={{ background }}
      role="group"
      aria-label="Scene"
    >
      {/* Theme texture overlay */}
      {themeOverlay && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: themeOverlay }}
        />
      )}

      {/* Inner shadow for depth */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{ boxShadow: 'inset 0 2px 20px rgba(0,0,0,0.25), inset 0 0 60px rgba(0,0,0,0.08)' }}
      />

      {/* Vignette */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.2) 100%)',
        }}
      />

      {hotspots.map((h) => {
        const found = foundIds.has(h.id)
        const w = h.width ?? DEFAULT_SIZE
        const ht = h.height ?? DEFAULT_SIZE
        const hasLabel = !!h.label
        const tappable = !!h.tappable
        const style = hasLabel ? objectStyles.get(h.id) : undefined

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
              ${found ? 'z-10' : 'z-0'}
              ${!found && hasLabel ? 'cursor-pointer hover:z-20 hover:scale-110 hover:shadow-xl' : ''}
            `}
            style={{
              left: `${h.x}%`,
              top: `${h.y}%`,
              width: `${w}%`,
              height: `${ht}%`,
              transform: !found && style
                ? `translate(-50%, -50%) rotate(${style.rotation}deg)`
                : undefined,
            }}
          >
            {/* Paper note */}
            {!found && hasLabel && style?.container === 'paper' && (
              <div
                className="flex h-full w-full flex-col items-center justify-center rounded-sm px-1"
                style={{
                  background: 'linear-gradient(135deg, #FFF8DC, #F5E6C8, #EDE0C8)',
                  boxShadow: '2px 3px 8px rgba(0,0,0,0.25), 0 1px 2px rgba(0,0,0,0.15)',
                  border: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                {/* Tape strip */}
                <div
                  className="absolute -top-1 left-1/2 h-2 -translate-x-1/2 rounded-sm"
                  style={{
                    width: '40%',
                    background: 'rgba(255,255,200,0.7)',
                    boxShadow: '0 0 2px rgba(0,0,0,0.1)',
                  }}
                />
                <span className="pointer-events-none text-center font-mono text-[0.6rem] font-semibold leading-tight text-stone-700 sm:text-[0.75rem]">
                  {h.label}
                </span>
              </div>
            )}

            {/* Tag */}
            {!found && hasLabel && style?.container === 'tag' && (
              <div className="relative flex h-full w-full items-center justify-center rounded-full px-2">
                {/* Tag body */}
                <div
                  className="flex h-full w-full items-center justify-center rounded-full"
                  style={{
                    background: 'linear-gradient(180deg, #E8D5B7, #D4B896)',
                    boxShadow: '1px 2px 6px rgba(0,0,0,0.25)',
                    border: '1.5px solid rgba(0,0,0,0.12)',
                  }}
                >
                  <span className="pointer-events-none text-center font-mono text-[0.6rem] font-semibold leading-tight text-stone-800 sm:text-[0.75rem]">
                    {h.label}
                  </span>
                </div>
                {/* Hole */}
                <div
                  className="absolute right-0.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full"
                  style={{
                    background: 'rgba(0,0,0,0.15)',
                    boxShadow: 'inset 0 0 2px rgba(0,0,0,0.2)',
                  }}
                />
              </div>
            )}

            {/* Sticker */}
            {!found && hasLabel && style?.container === 'sticker' && (
              <div
                className="flex h-full w-full items-center justify-center rounded-lg px-1"
                style={{
                  background: 'linear-gradient(135deg, #4A90D9, #357ABD)',
                  boxShadow: '1px 2px 8px rgba(0,0,0,0.3), 0 0 12px rgba(74,144,217,0.2)',
                  border: '1.5px solid rgba(255,255,255,0.3)',
                }}
              >
                <span className="pointer-events-none text-center font-mono text-[0.6rem] font-bold leading-tight text-white sm:text-[0.75rem]">
                  {h.label}
                </span>
              </div>
            )}

            {/* Sign / plaque */}
            {!found && hasLabel && style?.container === 'sign' && (
              <div
                className="flex h-full w-full items-center justify-center rounded-md px-1"
                style={{
                  background: 'linear-gradient(180deg, #2C3E50, #34495E)',
                  boxShadow: '2px 3px 8px rgba(0,0,0,0.35)',
                  border: '2px solid rgba(189,195,199,0.4)',
                }}
              >
                <span className="pointer-events-none text-center font-mono text-[0.6rem] font-bold leading-tight text-white sm:text-[0.75rem]">
                  {h.label}
                </span>
              </div>
            )}

            {/* Badge / circle */}
            {!found && hasLabel && style?.container === 'badge' && (
              <div
                className="flex h-full w-full items-center justify-center rounded-full px-1"
                style={{
                  background: 'linear-gradient(135deg, #E67E22, #D35400)',
                  boxShadow: '1px 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                }}
              >
                <span className="pointer-events-none text-center font-mono text-[0.6rem] font-bold leading-tight text-white sm:text-[0.75rem]">
                  {h.label}
                </span>
              </div>
            )}

            {/* Invisible hotspot (TreasureHunt — no label, not tappable) */}
            {!found && !hasLabel && !tappable && (
              <div className="h-full w-full rounded-full" />
            )}

            {/* Tappable idle pulse — soft white breathing ring on every
                clickable spot. Lets the player see that there is something
                to find and roughly where, without giving away content.
                Replaced by the gold hint pulse and green ✔️ at higher
                priority states. */}
            {!found && tappable && highlightedHotspotId !== h.id && (
              <motion.div
                aria-hidden="true"
                initial={reducedMotion ? false : { scale: 0.9, opacity: 0.3 }}
                animate={
                  reducedMotion
                    ? { scale: 1, opacity: 0.35 }
                    : { scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }
                }
                transition={
                  reducedMotion
                    ? { duration: 0.2 }
                    : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  className="h-full w-full rounded-full border-2 border-white/80"
                  style={{
                    background: 'radial-gradient(circle, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.05) 60%, transparent 100%)',
                    boxShadow: '0 0 12px 2px rgba(255,255,255,0.35)',
                  }}
                />
              </motion.div>
            )}

            {/* Hinted highlight — pulses on the targeted hotspot so the
                player can find the next click even though the spot is
                otherwise invisible. Shows for both labeled and unlabeled
                hotspots; never overrides the found ✔️. */}
            {!found && highlightedHotspotId === h.id && (
              <motion.div
                aria-hidden="true"
                initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
                animate={
                  reducedMotion
                    ? { scale: 1, opacity: 1 }
                    : { scale: [1, 1.25, 1], opacity: [0.9, 0.55, 0.9] }
                }
                transition={
                  reducedMotion
                    ? { duration: 0.2 }
                    : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                }
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  className="h-full w-full rounded-full border-2 border-gold"
                  style={{
                    boxShadow: '0 0 18px 4px rgba(255, 215, 0, 0.55), inset 0 0 12px rgba(255, 215, 0, 0.35)',
                  }}
                />
                <span className="absolute text-base drop-shadow-[0_0_4px_rgba(0,0,0,0.6)]">
                  ✨
                </span>
              </motion.div>
            )}

            {/* Found state */}
            <AnimatePresence>
              {found && (
                <motion.div
                  initial={reducedMotion ? undefined : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-green-400 bg-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.5)]"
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
