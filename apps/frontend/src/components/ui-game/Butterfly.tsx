import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { seededRandom } from './seededRandom'

type Edge = 'left' | 'right' | 'top' | 'bottom'
type Palette = 'violet' | 'cyan'

interface Appearance {
  id: number
  xPath: number[]
  yPath: number[]
  times: number[]
  duration: number
  size: number
  tilt: number
  palette: Palette
  bobAxis: 'x' | 'y'
  bobAmount: number
}

const COLORS: Record<Palette, { fill: string; glow: string }> = {
  violet: {
    fill: 'rgba(167, 139, 250, 0.85)',
    glow: 'rgba(167, 139, 250, 0.65)',
  },
  cyan: {
    fill: 'rgba(34, 211, 238, 0.85)',
    glow: 'rgba(34, 211, 238, 0.65)',
  },
}

const MIN_INTERVAL_MS = 6_000
const MAX_INTERVAL_MS = 12_000
const FIRST_MIN_DELAY_MS = 1_500
const FIRST_MAX_DELAY_MS = 4_000
const MIN_DURATION_S = 9
const MAX_DURATION_S = 14
const MIN_SIZE = 44
const MAX_SIZE = 68
const MAX_CONCURRENT = 3

function pickEdge(seed: number): Edge {
  const r = seededRandom(seed)
  if (r < 0.45) return 'left'
  if (r < 0.9) return 'right'
  if (r < 0.95) return 'top'
  return 'bottom'
}

function pickPalette(seed: number): Palette {
  return seededRandom(seed) < 0.5 ? 'violet' : 'cyan'
}

const WAYPOINT_COUNT = 3

/** Randomized in-bounds waypoint for the given axis position along the flight (0=start, 1=end). */
function waypoint(id: number, seedBase: number, t: number): number {
  return 10 + seededRandom(id * seedBase + t * 97.7) * 80
}

function buildAppearance(id: number): Appearance {
  const edge = pickEdge(id * 7.31 + 1)
  const band = 0.15 + seededRandom(id * 13.79 + 2) * 0.7
  const duration =
    MIN_DURATION_S + seededRandom(id * 21.13 + 3) * (MAX_DURATION_S - MIN_DURATION_S)
  const size = MIN_SIZE + seededRandom(id * 5.41 + 4) * (MAX_SIZE - MIN_SIZE)
  const tilt = (seededRandom(id * 9.17 + 5) - 0.5) * 16
  const palette = pickPalette(id * 3.07 + 6)
  const bobAmount = 8 + seededRandom(id * 11.91 + 7) * 6

  const isHorizontal = edge === 'left' || edge === 'right'
  const startX = isHorizontal ? (edge === 'left' ? -12 : 112) : band * 100
  const startY = isHorizontal ? band * 100 : edge === 'top' ? -12 : 112
  const endX = isHorizontal ? (edge === 'left' ? 112 : -12) : waypoint(id, 31.91, 1)
  const endY = isHorizontal ? waypoint(id, 17.43, 1) : edge === 'top' ? 112 : -12

  // Build a randomized multi-point path between entry and exit edges so
  // successive flights trace distinct routes rather than a fixed line + bob.
  const xPath = [startX]
  const yPath = [startY]
  const times = [0]
  for (let i = 1; i <= WAYPOINT_COUNT; i += 1) {
    const t = i / (WAYPOINT_COUNT + 1)
    xPath.push(isHorizontal ? startX + (endX - startX) * t : waypoint(id, 41.23 + i * 3.7, t))
    yPath.push(isHorizontal ? waypoint(id, 53.61 + i * 4.9, t) : startY + (endY - startY) * t)
    times.push(t)
  }
  xPath.push(endX)
  yPath.push(endY)
  times.push(1)

  return {
    id,
    xPath,
    yPath,
    times,
    duration,
    size,
    tilt,
    palette,
    bobAxis: isHorizontal ? 'y' : 'x',
    bobAmount,
  }
}

/**
 * Ambient butterflies (up to MAX_CONCURRENT at once) that spawn on a
 * recurring interval, enter from a random screen edge, follow a randomized
 * multi-waypoint path with a sine-wave bob, and exit near the opposite edge.
 * Inline SVG with a CSS wing-flap keyframe; fully skipped when reduced
 * motion is requested. Mounted once in the root route so it floats over
 * every page. Purely decorative: pointer-events-none, never blocks input.
 */
export function Butterfly() {
  const reduced = useReducedMotion()
  const [appearances, setAppearances] = useState<Appearance[]>([])
  const nextIdRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const scheduleNextRef = useRef<(delayMs: number) => void>(() => {})

  const clearScheduled = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleNext = useCallback(
    (delayMs: number) => {
      clearScheduled()
      timerRef.current = window.setTimeout(() => {
        nextIdRef.current += 1
        setAppearances((prev) =>
          prev.length >= MAX_CONCURRENT ? prev : [...prev, buildAppearance(nextIdRef.current)],
        )
        const nextDelay =
          MIN_INTERVAL_MS +
          seededRandom(performance.now() * 0.001 + nextIdRef.current) *
            (MAX_INTERVAL_MS - MIN_INTERVAL_MS)
        scheduleNextRef.current(nextDelay)
      }, delayMs)
    },
    [clearScheduled],
  )

  useEffect(() => {
    scheduleNextRef.current = scheduleNext
  }, [scheduleNext])

  useEffect(() => {
    if (reduced) return
    const firstDelay =
      FIRST_MIN_DELAY_MS +
      seededRandom(Date.now() * 0.001 + 1) *
        (FIRST_MAX_DELAY_MS - FIRST_MIN_DELAY_MS)
    scheduleNext(firstDelay)
    return clearScheduled
  }, [reduced, scheduleNext, clearScheduled])

  const handleAnimationComplete = (id: number) => {
    setAppearances((prev) => prev.filter((a) => a.id !== id))
  }

  if (reduced) return null
  if (appearances.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <style>{`
        @keyframes butterfly-flap {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.45); }
        }
        .butterfly-wing {
          transform-box: fill-box;
          transform-origin: center;
          animation: butterfly-flap 0.18s ease-in-out infinite;
        }
      `}</style>
      {appearances.map((appearance) => {
        const colors = COLORS[appearance.palette]
        const bobKeyframes =
          appearance.bobAxis === 'y'
            ? { y: [-appearance.bobAmount, appearance.bobAmount, -appearance.bobAmount] }
            : { x: [-appearance.bobAmount, appearance.bobAmount, -appearance.bobAmount] }

        return (
          <motion.div
            key={appearance.id}
            initial={{
              x: `${appearance.xPath[0]}vw`,
              y: `${appearance.yPath[0]}vh`,
              opacity: 0,
              rotate: appearance.tilt,
            }}
            animate={{
              x: appearance.xPath.map((v) => `${v}vw`),
              y: appearance.yPath.map((v) => `${v}vh`),
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: appearance.duration,
              ease: 'easeInOut',
              times: appearance.times,
              opacity: { duration: appearance.duration, times: [0, 0.08, 0.92, 1] },
            }}
            onAnimationComplete={() => handleAnimationComplete(appearance.id)}
            className="absolute left-0 top-0"
            style={{ width: appearance.size, height: appearance.size * 0.7 }}
          >
            <motion.div
              animate={bobKeyframes}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-full"
            >
              <svg
                viewBox="0 0 40 28"
                width={appearance.size}
                height={appearance.size * 0.7}
                aria-hidden="true"
                style={{ overflow: 'visible', filter: `drop-shadow(0 0 6px ${colors.glow})` }}
              >
                <g className="butterfly-wing">
                  <path
                    d="M18 14 C 14 4, 4 4, 4 12 C 4 18, 12 20, 18 14 Z"
                    fill={colors.fill}
                  />
                </g>
                <g className="butterfly-wing">
                  <path
                    d="M22 14 C 26 4, 36 4, 36 12 C 36 18, 28 20, 22 14 Z"
                    fill={colors.fill}
                  />
                </g>
                <ellipse cx="20" cy="14" rx="1.4" ry="4" fill="rgba(8,16,12,0.9)" />
                <line
                  x1="20"
                  y1="10"
                  x2="18"
                  y2="7"
                  stroke="rgba(8,16,12,0.9)"
                  strokeWidth="0.6"
                  strokeLinecap="round"
                />
                <line
                  x1="20"
                  y1="10"
                  x2="22"
                  y2="7"
                  stroke="rgba(8,16,12,0.9)"
                  strokeWidth="0.6"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}

export default Butterfly
