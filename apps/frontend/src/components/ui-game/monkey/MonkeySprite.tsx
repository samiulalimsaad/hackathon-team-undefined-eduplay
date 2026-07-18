import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useClientPrefsStore } from '../../../store/clientPrefsStore'
import { monkeyCharacter } from '../ambientCharacters'
import { createMonkeyManager, type MonkeyManager } from './MonkeyManager'
import {
  buildPeekAnimation,
  buildExitAnimation,
  buildBehaviorAnimation,
  buildAnchorStyle,
  buildBlinkConfig,
} from './MonkeyAnimator'
import { getSpriteForBehavior } from './MonkeyBehavior'
import { playMonkeySound } from './MonkeySound'
import type { MonkeyCompanionConfig, MonkeyStateSnapshot } from './types'

/** Sprite image map — lazy-loaded via Vite's asset pipeline. */
import idleSprite from './sprites/idle.webp'

const SPRITE_MAP: Record<string, string> = {
  idle: idleSprite,
  // Additional sprites would be imported here when art assets are added:
  // blink: blinkSprite,
  // wave: waveSprite,
  // etc.
}

function resolveSprite(behavior: MonkeyStateSnapshot['behavior']): string {
  const key = getSpriteForBehavior(behavior)
  return SPRITE_MAP[key] ?? SPRITE_MAP.idle
}

/** Default config uses the bundled monkey. */
const DEFAULT_CONFIG: Partial<MonkeyCompanionConfig> = {
  characters: [monkeyCharacter],
}

/** Stable "no manager" snapshot. */
const IDLE_SNAPSHOT: MonkeyStateSnapshot = { phase: 'hidden', reducedMotion: false }

export interface CuriousMonkeyProps {
  config?: Partial<MonkeyCompanionConfig>
  zIndex?: number
}

/**
 * Border-peeking monkey companion.
 *
 * Owns no animation state, no timers, no event listeners — all logic
 * lives in the manager. The manager is created lazily, only when the
 * user has ambient companions enabled, and is torn down on unmount.
 *
 * When the manager is idle, the renderer returns `null` — zero DOM,
 * zero listeners, zero timers.
 */
export function CuriousMonkey({ config, zIndex = 90 }: CuriousMonkeyProps) {
  const ambientEnabled = useClientPrefsStore((s) => s.ambientCompanions)

  const resolvedConfig = useMemo<Partial<MonkeyCompanionConfig>>(
    () => ({ ...DEFAULT_CONFIG, ...config }),
    [config],
  )

  const manager = useMemo<MonkeyManager | null>(() => {
    if (!ambientEnabled) return null
    return createMonkeyManager(resolvedConfig)
  }, [ambientEnabled, resolvedConfig])

  // Lifecycle: start on mount, destroy on unmount or manager change.
  useEffect(() => {
    if (!manager) return
    manager.start()
    return () => {
      manager.destroy()
    }
  }, [manager])

  // Stable subscribe / getSnapshot for useSyncExternalStore.
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!manager) return () => {}
      return manager.subscribe(listener)
    },
    [manager],
  )
  const getSnapshot = useCallback(() => {
    if (!manager) return IDLE_SNAPSHOT
    return manager.getState()
  }, [manager])
  const getServerSnapshot = useCallback(() => IDLE_SNAPSHOT, [])

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      manager?.handleMouseMove(e.clientX, e.clientY)
    },
    [manager],
  )

  const handleClick = useCallback(() => {
    if (state.phase === 'idle' || state.phase === 'reacting') {
      playMonkeySound('startle')
      manager?.handleClick()
    }
  }, [manager, state.phase])

  if (!manager) return null
  if (state.phase === 'hidden' || state.phase === 'cooldown') {
    return null
  }

  return (
    <MonkeyRenderer
      state={state}
      zIndex={zIndex}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
    />
  )
}

export default CuriousMonkey

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

interface MonkeyRendererProps {
  state: MonkeyStateSnapshot
  zIndex: number
  onMouseMove: (e: React.MouseEvent) => void
  onClick: () => void
}

function MonkeyRenderer({ state, zIndex, onMouseMove, onClick }: MonkeyRendererProps) {
  const { character, side, vertical, behavior, timestamps, reducedMotion, phase } = state
  if (!character || !side || vertical === undefined || !timestamps) return null

  const isExiting = phase === 'hiding' || phase === 'reacting'
  const isInteractive = phase === 'idle' || phase === 'reacting'

  // Build animation parameters
  const anim = isExiting ? buildExitAnimation(state) : buildPeekAnimation(state)
  if (!anim) return null

  const behaviorAnim = !isExiting
    ? buildBehaviorAnimation(behavior, side, reducedMotion)
    : null

  const anchorStyle = buildAnchorStyle(side, character, vertical)

  const spriteSrc = resolveSprite(behavior)

  // Blink overlay config — use a stable hash of state.id to decide
  const shouldBlink = state.id
    ? parseInt(state.id.slice(-6), 10) % 100 < 60
    : false
  const enterMs = Math.max(50, timestamps.observeAt - timestamps.enterAt)
  const observeMs = Math.max(50, timestamps.exitAt - timestamps.observeAt)
  const exitMs = Math.max(50, timestamps.endAt - timestamps.exitAt)
  const totalMs = enterMs + observeMs + exitMs

  const blinkConfig =
    !isExiting && !reducedMotion && (behavior === 'blink' || shouldBlink)
      ? buildBlinkConfig(side, character, vertical, enterMs, observeMs, totalMs)
      : null

  // Sound triggers — use stable hash for random decisions
  const shouldPeekSound = state.id
    ? parseInt(state.id.slice(-4), 10) % 100 < 30
    : false
  if (phase === 'peeking' && behavior) {
    if (behavior === 'startled') playMonkeySound('startle')
    else if (behavior === 'curious') playMonkeySound('hmm')
    else if (shouldPeekSound) playMonkeySound('peek')
  }
  if (isExiting) playMonkeySound('hide')

  return (
    <>
      <AnimatePresence>
        <motion.img
          key={state.id}
          src={spriteSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          loading="lazy"
          className={
            isInteractive
              ? 'pointer-events-auto fixed left-0 top-0 z-[var(--monkey-z)] select-none cursor-pointer [-webkit-user-drag:none]'
              : 'pointer-events-none fixed left-0 top-0 z-[var(--monkey-z)] select-none [-webkit-user-drag:none]'
          }
          style={
            {
              ...anchorStyle,
              width: character.size.width,
              height: character.size.height,
              '--monkey-z': zIndex,
              willChange: 'transform',
            } as React.CSSProperties
          }
          initial={anim.initial}
          animate={{
            ...anim.animate,
            ...(behaviorAnim ?? {}),
          }}
          transition={{
            ...anim.transition,
            ...(behaviorAnim?.transition as object),
          }}
          onMouseMove={isInteractive ? onMouseMove : undefined}
          onClick={isInteractive ? onClick : undefined}
        />
      </AnimatePresence>
      {blinkConfig && !isExiting ? (
        <motion.div
          key={`${state.id}-blink`}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[var(--monkey-z)] rounded-full bg-black will-change-transform"
          style={
            {
              ...blinkConfig.style,
              '--monkey-z': zIndex,
            } as React.CSSProperties
          }
          initial={{ scaleY: 1, opacity: 0.85 }}
          animate={blinkConfig.animate}
          transition={{
            duration: totalMs / 1000,
            times: blinkConfig.transition.times,
            ease: 'easeOut',
          }}
        />
      ) : null}
    </>
  )
}
