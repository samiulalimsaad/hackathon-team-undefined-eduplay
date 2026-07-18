import type { Side } from '../ambientCharacters'
import type { MonkeyBehavior, MonkeyStateSnapshot } from './types'

/** Sprite-local rectangle that should be visible at peak. */
type Viewport = { x: number; y: number; width: number; height: number }

function getViewport(character: {
  size: { width: number; height: number }
  viewport?: Viewport
}): Viewport {
  return (
    character.viewport ?? {
      x: 0,
      y: 0,
      width: character.size.width,
      height: character.size.height,
    }
  )
}

/** Off-screen / peak offsets for a given side and viewport dimensions. */
interface AxisOffsets {
  offX: number
  peakX: number
  offY: number
  peakY: number
}

function computeAxisOffsets(
  side: Side,
  character: { size: { width: number; height: number }; viewport?: Viewport },
): AxisOffsets {
  const vp = getViewport(character)
  const { width: w, height: h } = character.size
  switch (side) {
    case 'left':
      return { offX: -w + vp.width - w, peakX: -w + vp.width, offY: 0, peakY: 0 }
    case 'right':
      return { offX: w - vp.width + w, peakX: w - vp.width, offY: 0, peakY: 0 }
    case 'top':
      return { offX: 0, peakX: 0, offY: -h + vp.height - h, peakY: -h + vp.height }
    case 'bottom':
      return { offX: 0, peakX: 0, offY: h - vp.height + h, peakY: h - vp.height }
  }
}

/**
 * Build the main peek animation keyframes.
 * Returns framer-motion-compatible `animate`, `transition`, and `initial` configs.
 */
export function buildPeekAnimation(state: MonkeyStateSnapshot) {
  const { side, timestamps, lookDir, reducedMotion } = state
  if (!side || !timestamps) return null

  const character = state.character ?? { size: { width: 130, height: 144 } }
  const { offX, peakX, offY, peakY } = computeAxisOffsets(side, character)

  const enterMs = Math.max(50, timestamps.observeAt - timestamps.enterAt)
  const observeMs = Math.max(50, timestamps.exitAt - timestamps.observeAt)
  const exitMs = Math.max(50, timestamps.endAt - timestamps.exitAt)
  const totalMs = enterMs + observeMs + exitMs

  // 4-stop times: [hidden, peak, peak, hidden]
  const times: [number, number, number, number] = reducedMotion
    ? [0, 1, 1, 1]
    : [0, enterMs / totalMs, (enterMs + observeMs) / totalMs, 1]

  const isHorizontal = side === 'left' || side === 'right'

  // Shake: rapid jitter perpendicular to peek direction
  const SHAKE_AMPLITUDE = 4
  const SHAKE_WINDOW_MS = 300
  const shakeEndMs = enterMs + SHAKE_WINDOW_MS
  const shakeTimes: [number, number, number, number, number, number, number, number] =
    reducedMotion
      ? [0, 1, 1, 1, 1, 1, 1, 1]
      : [
          0,
          enterMs / totalMs,
          (enterMs + SHAKE_WINDOW_MS * 0.2) / totalMs,
          (enterMs + SHAKE_WINDOW_MS * 0.4) / totalMs,
          (enterMs + SHAKE_WINDOW_MS * 0.6) / totalMs,
          shakeEndMs / totalMs,
          (enterMs + observeMs) / totalMs,
          1,
        ]

  const xShakeKeyframes: [number, number, number, number, number, number, number, number] =
    reducedMotion
      ? [offX, peakX, peakX, peakX, peakX, peakX, peakX, offX]
      : [
          offX,
          peakX,
          peakX + SHAKE_AMPLITUDE,
          peakX - SHAKE_AMPLITUDE * 0.7,
          peakX + SHAKE_AMPLITUDE * 0.4,
          peakX,
          peakX,
          offX,
        ]

  const yShakeKeyframes: [number, number, number, number, number, number, number, number] =
    reducedMotion
      ? [offY, peakY, peakY, peakY, peakY, peakY, peakY, offY]
      : [
          offY,
          peakY,
          peakY + SHAKE_AMPLITUDE,
          peakY - SHAKE_AMPLITUDE * 0.7,
          peakY + SHAKE_AMPLITUDE * 0.4,
          peakY,
          peakY,
          offY,
        ]

  // Look-around rotation while at peak
  const rotateKeyframes: [number, number, number, number] = reducedMotion
    ? [0, 0, 0, 0]
    : [0, (lookDir ?? 0) * 4, (lookDir ?? 0) * -2, 0]

  // Opacity: fade in/out for reduced motion, solid for full animation
  const opacityKeyframes: [number, number, number, number] = reducedMotion
    ? [0, 1, 1, 0]
    : [1, 1, 1, 1]

  // Per-edge static flip
  const flipX: 1 | -1 = side === 'right' ? -1 : 1
  const flipY: 1 | -1 = side === 'top' ? -1 : 1

  return {
    animate: {
      x: isHorizontal ? xShakeKeyframes : [offX, peakX, peakX, offX],
      y: isHorizontal ? [offY, peakY, peakY, offY] : yShakeKeyframes,
      rotate: rotateKeyframes,
      scaleX: flipX,
      scaleY: flipY,
      opacity: opacityKeyframes,
    },
    transition: {
      x: {
        duration: totalMs / 1000,
        times: isHorizontal ? shakeTimes : times,
        ease: 'easeInOut' as const,
      },
      y: {
        duration: totalMs / 1000,
        times: isHorizontal ? times : shakeTimes,
        ease: 'easeInOut' as const,
      },
      rotate: { duration: totalMs / 1000, times, ease: 'easeInOut' as const },
      opacity: { duration: 0.18, ease: 'easeOut' as const },
    },
    initial: {
      x: offX,
      y: offY,
      rotate: 0,
      scaleX: flipX,
      scaleY: flipY,
      opacity: reducedMotion ? 0 : 1,
    },
  }
}

/**
 * Build the "escape" animation when the user clicks the monkey.
 * Fast slide out with a spin.
 */
export function buildExitAnimation(state: MonkeyStateSnapshot) {
  const { side, timestamps, reducedMotion } = state
  if (!side || !timestamps) return null

  const character = state.character ?? { size: { width: 130, height: 144 } }
  const { offX, offY } = computeAxisOffsets(side, character)

  const exitMs = Math.max(50, timestamps.endAt - timestamps.exitAt)
  const speedMultiplier = 0.5

  const flipX: 1 | -1 = side === 'right' ? -1 : 1
  const flipY: 1 | -1 = side === 'top' ? -1 : 1

  if (reducedMotion) {
    return {
      animate: {
        x: [0, offX],
        y: [0, offY],
        rotate: [0, 0],
        scaleX: flipX,
        scaleY: flipY,
        opacity: [1, 0],
      },
      transition: {
        duration: (exitMs * speedMultiplier) / 1000,
        ease: 'easeIn' as const,
      },
      initial: {
        x: 0,
        y: 0,
        rotate: 0,
        scaleX: flipX,
        scaleY: flipY,
        opacity: 1,
      },
    }
  }

  return {
    animate: {
      x: [0, offX * 0.3, offX],
      y: [0, offY * 0.3, offY],
      rotate: [0, side === 'left' ? -20 : side === 'right' ? 20 : 0, 0],
      scaleX: flipX,
      scaleY: flipY,
      opacity: [1, 1, 0],
    },
    transition: {
      duration: (exitMs * speedMultiplier) / 1000,
      ease: 'easeIn' as const,
    },
    initial: {
      x: 0,
      y: 0,
      rotate: 0,
      scaleX: flipX,
      scaleY: flipY,
      opacity: 1,
    },
  }
}

/**
 * Build behavior-specific animation overlays.
 * Returns additional framer-motion props to merge with the base peek animation.
 */
export function buildBehaviorAnimation(
  behavior: MonkeyBehavior | undefined,
  side: Side,
  _reducedMotion: boolean,
): Record<string, unknown> | null {
  if (!behavior || _reducedMotion) return null

  switch (behavior) {
    case 'tiltHead':
      return {
        rotate: [0, side === 'left' ? 12 : -12, 0],
        transition: { duration: 0.6, ease: 'easeInOut' },
      }
    case 'wave':
      return {
        x: [0, side === 'left' ? 6 : -6, 0, side === 'left' ? 4 : -4, 0],
        transition: { duration: 0.8, ease: 'easeInOut' },
      }
    case 'scratch':
      return {
        y: [0, -3, 2, -2, 0],
        rotate: [0, -3, 2, -1, 0],
        transition: { duration: 0.7, ease: 'easeInOut' },
      }
    case 'curious':
      return {
        scale: [1, 1.05, 1],
        transition: { duration: 0.5, ease: 'easeInOut' },
      }
    case 'shake':
      return {
        x: [0, 3, -3, 2, -2, 0],
        transition: { duration: 0.4, ease: 'easeInOut' },
      }
    case 'startled':
      return {
        scale: [1, 1.15, 1],
        y: [0, -5, 0],
        transition: { duration: 0.3, ease: 'easeOut' },
      }
    default:
      return null
  }
}

/**
 * Compute anchor position for the sprite so the visible viewport is flush
 * with the chosen edge at peak.
 */
export function buildAnchorStyle(
  side: Side,
  character: { size: { width: number; height: number }; viewport?: Viewport },
  vertical: number,
): React.CSSProperties {
  const vp = getViewport(character)
  const { width: w, height: h } = character.size
  switch (side) {
    case 'left':
      return {
        left: -w + vp.width,
        top: anchorTop(vertical, vp.height),
      }
    case 'right':
      return {
        right: -w + vp.width,
        top: anchorTop(vertical, vp.height),
      }
    case 'top':
      return {
        top: 0,
        left: anchorLeft(vertical, vp.width),
      }
    case 'bottom':
      return {
        bottom: vp.height - h,
        left: anchorLeft(vertical, vp.width),
      }
  }
}

function anchorTop(vertical: number, height: number): number {
  if (typeof window === 'undefined') return 0
  const max = Math.max(0, window.innerHeight - height)
  return Math.min(max, Math.max(0, vertical * max))
}

function anchorLeft(vertical: number, width: number): number {
  if (typeof window === 'undefined') return 0
  const max = Math.max(0, window.innerWidth - width)
  return Math.min(max, Math.max(0, vertical * max))
}

/**
 * Build the blink overlay position and animation.
 */
export function buildBlinkConfig(
  side: Side,
  character: { size: { width: number; height: number }; viewport?: Viewport },
  vertical: number,
  enterMs: number,
  observeMs: number,
  totalMs: number,
): {
  style: React.CSSProperties
  animate: { scaleY: number[]; opacity: number[] }
  transition: {
    duration: number
    times: [number, number, number, number, number]
    ease: string
  }
} | null {
  const vp = getViewport(character)
  const { width: w, height: h } = character.size
  const blinkW = Math.max(4, vp.width * 0.08)
  const blinkH = Math.max(2, vp.height * 0.08)
  const offsetX = vp.width * 0.4
  const offsetY = vp.height * 0.4
  const blinkMs = enterMs + observeMs * 0.3
  const blinkDurationMs = 120

  const startFrac = Math.min(0.99, Math.max(0, blinkMs / totalMs))
  const midFrac = Math.min(0.999, startFrac + blinkDurationMs / 2 / totalMs)
  const endFrac = Math.min(1, startFrac + blinkDurationMs / totalMs)

  let style: React.CSSProperties = {}
  switch (side) {
    case 'left':
      style = {
        left: offsetX,
        top: anchorTop(vertical, vp.height) + offsetY,
        width: blinkW,
        height: blinkH,
      }
      break
    case 'right': {
      const mirroredX = w - offsetX - blinkW
      style = {
        right: mirroredX,
        top: anchorTop(vertical, vp.height) + offsetY,
        width: blinkW,
        height: blinkH,
      }
      break
    }
    case 'top': {
      const mirroredY = h - offsetY - blinkH
      style = {
        top: mirroredY,
        left: anchorLeft(vertical, vp.width) + offsetX,
        width: blinkW,
        height: blinkH,
      }
      break
    }
    case 'bottom':
      style = {
        bottom: vp.height - offsetY - blinkH,
        left: anchorLeft(vertical, vp.width) + offsetX,
        width: blinkW,
        height: blinkH,
      }
      break
  }

  return {
    style,
    animate: {
      scaleY: [1, 1, 0.08, 1, 1],
      opacity: [0.85, 0.85, 1, 0.85, 0.85],
    },
    transition: {
      duration: totalMs / 1000,
      times: [0, startFrac, midFrac, endFrac, 1],
      ease: 'easeOut',
    },
  }
}
