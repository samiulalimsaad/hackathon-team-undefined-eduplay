import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { seededRandom } from './seededRandom'

type Edge = 'left' | 'right' | 'top' | 'bottom'
type Palette = 'violet' | 'cyan'

interface Appearance {
  id: number
  startX: number
  startY: number
  endX: number
  endY: number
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

const MIN_INTERVAL_MS = 15_000
const MAX_INTERVAL_MS = 30_000
const FIRST_MIN_DELAY_MS = 4_000
const FIRST_MAX_DELAY_MS = 10_000
const MIN_DURATION_S = 9
const MAX_DURATION_S = 14
const MIN_SIZE = 28
const MAX_SIZE = 44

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

function buildAppearance(id: number): Appearance {
  const edge = pickEdge(id * 7.31 + 1)
  const band = 0.15 + seededRandom(id * 13.79 + 2) * 0.7
  const duration =
    MIN_DURATION_S + seededRandom(id * 21.13 + 3) * (MAX_DURATION_S - MIN_DURATION_S)
  const size = MIN_SIZE + seededRandom(id * 5.41 + 4) * (MAX_SIZE - MIN_SIZE)
  const tilt = (seededRandom(id * 9.17 + 5) - 0.5) * 16
  const palette = pickPalette(id * 3.07 + 6)
  const bobAmount = 8 + seededRandom(id * 11.91 + 7) * 6

  if (edge === 'left' || edge === 'right') {
    const yEnd = 0.15 + seededRandom(id * 17.43 + 8) * 0.7
    return {
      id,
      startX: edge === 'left' ? -12 : 112,
      startY: band * 100,
      endX: edge === 'left' ? 112 : -12,
      endY: yEnd,
      duration,
      size,
      tilt,
      palette,
      bobAxis: 'y',
      bobAmount,
    }
  }

  const xEnd = 0.15 + seededRandom(id * 31.91 + 11) * 0.7
  return {
    id,
    startX: band * 100,
    startY: edge === 'top' ? -12 : 112,
    endX: xEnd,
    endY: edge === 'top' ? 112 : -12,
    duration,
    size,
    tilt,
    palette,
    bobAxis: 'x',
    bobAmount,
  }
}

/**
 * Ambient butterfly that appears at random intervals (15-30s), enters from
 * a random screen edge, follows a fluttery path with a sine-wave bob, and
 * exits the opposite edge. Inline SVG with a CSS wing-flap keyframe; fully
 * skipped when reduced motion is requested. Mounted once in the root route
 * so it floats over every page.
 */
export function Butterfly() {
  const reduced = useReducedMotion()
  const [appearance, setAppearance] = useState<Appearance | null>(null)
  const nextIdRef = useRef(0)
  const timerRef = useRef<number | null>(null)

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
        timerRef.current = null
        nextIdRef.current += 1
        setAppearance(buildAppearance(nextIdRef.current))
      }, delayMs)
    },
    [clearScheduled],
  )

  useEffect(() => {
    if (reduced) return
    const firstDelay =
      FIRST_MIN_DELAY_MS +
      seededRandom(Date.now() * 0.001 + 1) *
        (FIRST_MAX_DELAY_MS - FIRST_MIN_DELAY_MS)
    scheduleNext(firstDelay)
    return clearScheduled
  }, [reduced, scheduleNext, clearScheduled])

  const handleAnimationComplete = () => {
    if (reduced) return
    const delay =
      MIN_INTERVAL_MS +
      seededRandom(performance.now() * 0.001 + 1) *
        (MAX_INTERVAL_MS - MIN_INTERVAL_MS)
    scheduleNext(delay)
  }

  if (reduced) return null
  if (!appearance) return null

  const colors = COLORS[appearance.palette]
  const bobKeyframes =
    appearance.bobAxis === 'y'
      ? { y: [-appearance.bobAmount, appearance.bobAmount, -appearance.bobAmount] }
      : { x: [-appearance.bobAmount, appearance.bobAmount, -appearance.bobAmount] }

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
      <motion.div
        key={appearance.id}
        initial={{
          x: `${appearance.startX}vw`,
          y: `${appearance.startY}vh`,
          opacity: 0,
          rotate: appearance.tilt,
        }}
        animate={{
          x: `${appearance.endX}vw`,
          y: `${appearance.endY}vh`,
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          duration: appearance.duration,
          ease: 'easeInOut',
          opacity: { duration: appearance.duration, times: [0, 0.08, 0.92, 1] },
        }}
        onAnimationComplete={handleAnimationComplete}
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
    </div>
  )
}

export default Butterfly
