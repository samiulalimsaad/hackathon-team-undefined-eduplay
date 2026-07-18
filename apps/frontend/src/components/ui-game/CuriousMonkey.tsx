import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { useClientPrefsStore } from '../../store/clientPrefsStore'
import { monkeyCharacter, type Side } from './ambientCharacters'
import {
  type MonkeyConfig,
  type MonkeyState,
  createMonkeyEngine,
  resolveMonkeyConfig,
} from './monkeyEngine'

/** Default config uses the bundled monkey. Users can override `config.characters`. */
const DEFAULT_CONFIG: Partial<MonkeyConfig> = {
  characters: [monkeyCharacter],
}

/** Stable "no engine" snapshot — used as the server snapshot and as a fallback. */
const IDLE_STATE: MonkeyState = { kind: 'idle' }

export interface CuriousMonkeyProps {
  /** Optional config overrides. Defaults are sensible — pass only what you need. */
  config?: Partial<MonkeyConfig>
  /** Optional z-index override. Defaults to 90 (below the custom cursor, above HUD chrome). */
  zIndex?: number
}

/**
 * Ambient "curious monkey" (or any registered ambient character) that
 * occasionally peeks from a random screen edge.
 *
 * The component owns no animation state, no timers, and no event
 * listeners — all of that lives in `monkeyEngine`. The engine is
 * created lazily, only when the user has ambient companions enabled,
 * and is torn down on unmount or when the user toggles them off.
 *
 * When the engine is `idle`, the renderer returns `null` — zero DOM,
 * zero listeners, zero timers.
 */
export function CuriousMonkey({ config, zIndex = 90 }: CuriousMonkeyProps) {
  const ambientEnabled = useClientPrefsStore((s) => s.ambientCompanions)

  // Merge defaults + user overrides. The engine is recreated when this
  // object reference changes, which is fine since config changes are
  // rare (typically never at runtime).
  const resolvedConfig = useMemo<MonkeyConfig>(
    () => resolveMonkeyConfig({ ...DEFAULT_CONFIG, ...config }),
    [config],
  )

  // Engine is created only when ambient companions are enabled — no
  // closure cost, no listeners, nothing if the user has turned the
  // feature off.
  const engine = useMemo(() => {
    if (!ambientEnabled) return null
    return createMonkeyEngine(resolvedConfig)
    // resolvedConfig reference changes are intentional triggers to
    // rebuild the engine (its `cfg` is captured at construction).
  }, [ambientEnabled, resolvedConfig])

  // Lifecycle: start the engine on mount, destroy it on unmount or
  // when the engine reference changes. The engine has its own
  // `visibilitychange` listener that pauses / resumes it.
  useEffect(() => {
    if (!engine) return
    engine.start()
    return () => {
      engine.destroy()
    }
  }, [engine])

  // Stable subscribe / getSnapshot functions for useSyncExternalStore.
  // We can't pass `engine?.subscribe` directly because that would
  // change every render; useCallback keeps the reference stable for
  // as long as `engine` doesn't change.
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!engine) return () => {}
      return engine.subscribe(listener)
    },
    [engine],
  )
  const getSnapshot = useCallback(() => {
    if (!engine) return IDLE_STATE
    return engine.getState()
  }, [engine])
  const getServerSnapshot = useCallback(() => IDLE_STATE, [])

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (!engine) return null
  if (state.kind === 'idle') return null
  return <MonkeyRenderer state={state} zIndex={zIndex} />
}

export default CuriousMonkey

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

interface MonkeyRendererProps {
  state: Extract<MonkeyState, { kind: 'active' }>
  zIndex: number
}

/**
 * Pure renderer for an active spawn. Owns no state — derives its
 * keyframes from the engine state (which already includes the
 * reduced-motion flag captured at spawn time).
 */
function MonkeyRenderer({ state, zIndex }: MonkeyRendererProps) {
  // The engine captures reduced-motion at spawn time so a mid-flight
  // OS toggle doesn't yank the tween; trust the engine's snapshot.
  const reducedMotion = state.reducedMotion
  const { character, side, vertical } = state

  const enterMs = Math.max(50, state.observeAt - state.enterAt)
  const observeMs = Math.max(50, state.exitAt - state.observeAt)
  const exitMs = Math.max(50, state.endAt - state.exitAt)
  const totalMs = enterMs + observeMs + exitMs

  // Reshape into framer-motion's `transition.times`: 4 keyframes for
  // [hidden, peak, peak, hidden]. Reduced motion collapses to a fade.
  const times: [number, number, number, number] = reducedMotion
    ? [0, 1, 1, 1]
    : [0, enterMs / totalMs, (enterMs + observeMs) / totalMs, 1]

  // Off-screen / peak offsets per side. The element is anchored so
  // that at "natural" (no transform) only `peekAmount` pixels are
  // visible; we then translate by the character's full size to fully
  // hide it.
  const offX = axisX(side, character, 'hidden')
  const offY = axisY(side, character, 'hidden')
  const peakX = axisX(side, character, 'peak')
  const peakY = axisY(side, character, 'peak')

  // Shake: a rapid jitter perpendicular to the peek direction (Y for
  // left/right edges, X for top/bottom). Compressed into a short
  // SHAKE_WINDOW_MS window at the very start of the observe phase
  // so it reads as a quick vibration rather than a slow wobble.
  // An extra "hold at peak" keyframe keeps the monkey still between
  // the shake and the exit so the keyframes interpolate correctly.
  const SHAKE_AMPLITUDE = 4
  const SHAKE_WINDOW_MS = 300
  const isHorizontalPeek = side === 'left' || side === 'right'
  const shakeEndMs = enterMs + SHAKE_WINDOW_MS
  const shakeTimes: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ] = reducedMotion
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
  const xShakeKeyframes: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ] = reducedMotion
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
  const yShakeKeyframes: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ] = reducedMotion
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

  // Subtle "look around" rotation while at peak. -1 / +1 mean away /
  // toward; 0 means neutral. ±4deg, easing back to 0 on exit.
  const lookDir = state.lookDir
  const rotateKeyframes: [number, number, number, number] = reducedMotion
    ? [0, 0, 0, 0]
    : [0, lookDir * 4, lookDir * -2, 0]

  // Reduced motion fades opacity only; full animation keeps opacity 1
  // throughout and uses the slide for the motion.
  const opacityKeyframes: [number, number, number, number] = reducedMotion
    ? [0, 1, 1, 0]
    : [1, 1, 1, 1]

  // Per-edge static flip: top spawns hang upside down, right spawns are
  // mirrored so the face reads correctly when peeking from the right.
  // Left and bottom are the sprite's natural orientation.
  const flipX: 1 | -1 = side === 'right' ? -1 : 1
  const flipY: 1 | -1 = side === 'top' ? -1 : 1

  const clipPath = computeClipPath(character)
  const anchorStyle = buildAnchorStyle(side, character, vertical)

  // Blink overlay: thin dark ellipse over the eye area, briefly
  // squashed via scaleY. Triggered once at ~30% into the observe
  // phase, regardless of reduced motion.
  const blinkMs = enterMs + observeMs * 0.3
  const blinkDurationMs = 120

  return (
    <>
      <motion.img
        key={state.id}
        src={character.src}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        loading="lazy"
        className="pointer-events-none fixed left-0 top-0 z-[var(--monkey-z)] select-none [-webkit-user-drag:none]"
        style={
          {
            ...anchorStyle,
            width: character.size.width,
            height: character.size.height,
            clipPath,
            '--monkey-z': zIndex,
            willChange: 'transform',
          } as React.CSSProperties
        }
        initial={{
          x: offX,
          y: offY,
          rotate: 0,
          scaleX: flipX,
          scaleY: flipY,
          opacity: reducedMotion ? 0 : 1,
        }}
        animate={{
          x: isHorizontalPeek ? xShakeKeyframes : [offX, peakX, peakX, offX],
          y: isHorizontalPeek ? [offY, peakY, peakY, offY] : yShakeKeyframes,
          rotate: rotateKeyframes,
          scaleX: flipX,
          scaleY: flipY,
          opacity: opacityKeyframes,
        }}
        transition={{
          x: {
            duration: totalMs / 1000,
            times: isHorizontalPeek ? shakeTimes : times,
            ease: 'easeInOut',
          },
          y: {
            duration: totalMs / 1000,
            times: isHorizontalPeek ? times : shakeTimes,
            ease: 'easeInOut',
          },
          rotate: { duration: totalMs / 1000, times, ease: 'easeInOut' },
          opacity: { duration: 0.18, ease: 'easeOut' },
        }}
      />
      {state.willBlink && !reducedMotion ? (
        <motion.div
          key={`${state.id}-blink`}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[var(--monkey-z)] rounded-full bg-black will-change-transform"
          style={
            {
              ...blinkAnchorStyle(side, character, vertical),
              '--monkey-z': zIndex,
            } as React.CSSProperties
          }
          initial={{ scaleY: 1, opacity: 0.85 }}
          animate={{
            scaleY: [1, 1, 0.08, 1, 1],
            opacity: [0.85, 0.85, 1, 0.85, 0.85],
          }}
          transition={{
            duration: totalMs / 1000,
            times: relativeBlinkTimes(times, blinkMs, totalMs, blinkDurationMs),
            ease: 'easeOut',
          }}
        />
      ) : null}
    </>
  )
}

// ---------------------------------------------------------------------------
// Positioning helpers
// ---------------------------------------------------------------------------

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

/**
 * `clip-path: inset(top right bottom left)` that crops the sprite to
 * the viewport region. The body never renders — only the head.
 */
function computeClipPath(character: {
  size: { width: number; height: number }
  viewport?: Viewport
}): string {
  const vp = getViewport(character)
  const { width: w, height: h } = character.size
  const top = Math.max(0, vp.y)
  const right = Math.max(0, w - (vp.x + vp.width))
  const bottom = Math.max(0, h - (vp.y + vp.height))
  const left = Math.max(0, vp.x)
  return `inset(${top}px ${right}px ${bottom}px ${left}px)`
}

/**
 * Anchor the image so the viewport (head) is flush with the chosen
 * edge at peak. Top/bottom edges need different math than left/right:
 * the head sits at the top of the sprite, so for a top-edge peek the
 * image's top goes to y=0 (head visible at screen top), and for a
 * bottom-edge peek the image is offset so the head lands at screen
 * bottom.
 */
function buildAnchorStyle(
  side: Side,
  character: {
    size: { width: number; height: number }
    viewport?: Viewport
  },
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

function axisX(
  side: Side,
  character: { size: { width: number } },
  phase: 'hidden' | 'peak',
): number {
  if (side !== 'left' && side !== 'right') return 0
  const full = character.size.width
  if (phase === 'peak') return 0
  return side === 'left' ? -full : full
}

function axisY(
  side: Side,
  character: { size: { height: number } },
  phase: 'hidden' | 'peak',
): number {
  if (side !== 'top' && side !== 'bottom') return 0
  const full = character.size.height
  if (phase === 'peak') return 0
  return side === 'top' ? -full : full
}

/** For left/right edges, place the head along Y, clamped to keep on screen. */
function anchorTop(vertical: number, height: number): number {
  if (typeof window === 'undefined') return 0
  const max = Math.max(0, window.innerHeight - height)
  return Math.min(max, Math.max(0, vertical * max))
}

/** For top/bottom edges, place the head along X, clamped. */
function anchorLeft(vertical: number, width: number): number {
  if (typeof window === 'undefined') return 0
  const max = Math.max(0, window.innerWidth - width)
  return Math.min(max, Math.max(0, vertical * max))
}

/**
 * Position the blink overlay near the eye area of the head region.
 * Sized as a fraction of the viewport so it tracks head scale; placed
 * ~40% from the leading edge and ~40% from the top — a reasonable
 * proxy for most "head + face" sprites.
 *
 * When the image is flipped (top edge = scaleY(-1), right edge =
 * scaleX(-1)), the blink's offset is mirrored around the head's
 * center so the overlay stays on the eyes.
 */
function blinkAnchorStyle(
  side: Side,
  character: {
    size: { width: number; height: number }
    viewport?: Viewport
  },
  vertical: number,
): React.CSSProperties {
  const vp = getViewport(character)
  const w = Math.max(4, vp.width * 0.08)
  const h = Math.max(2, vp.height * 0.08)
  // Base offsets from the leading edge (left for X, top for Y).
  const offsetX = vp.width * 0.4
  const offsetY = vp.height * 0.4
  // Mirrored offsets: on a flipped image the "leading edge" is the
  // opposite side, so the offset is measured from that edge instead.
  const mirroredX = vp.width - offsetX - w
  const mirroredY = vp.height - offsetY - h
  switch (side) {
    case 'left':
      return {
        left: offsetX,
        top: anchorTop(vertical, vp.height) + offsetY,
        width: w,
        height: h,
      }
    case 'right':
      return {
        right: mirroredX,
        top: anchorTop(vertical, vp.height) + offsetY,
        width: w,
        height: h,
      }
    case 'top':
      return {
        top: mirroredY,
        left: anchorLeft(vertical, vp.width) + offsetX,
        width: w,
        height: h,
      }
    case 'bottom':
      return {
        bottom: vp.height - offsetY - h,
        left: anchorLeft(vertical, vp.width) + offsetX,
        width: w,
        height: h,
      }
  }
}

/**
 * Reshape the parent's 4-stop times into 5-stop times that include a
 * brief blink window during the observe phase.
 */
function relativeBlinkTimes(
  _parentTimes: [number, number, number, number],
  blinkAtMs: number,
  totalMs: number,
  blinkDurationMs: number,
): [number, number, number, number, number] {
  const startFrac = Math.min(0.99, Math.max(0, blinkAtMs / totalMs))
  const midFrac = Math.min(0.999, startFrac + (blinkDurationMs / 2) / totalMs)
  const endFrac = Math.min(1, startFrac + blinkDurationMs / totalMs)
  return [0, startFrac, midFrac, endFrac, 1]
}
