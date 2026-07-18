import type { AmbientCharacter, Side } from '../ambientCharacters'
import { chooseBehavior } from './MonkeyBehavior'
import type {
  MonkeyCompanionConfig,
  MonkeyEvent,
  MonkeyPhase,
  MonkeyStateSnapshot,
} from './types'
import { DEFAULT_COMPANION_CONFIG } from './types'

/** Uniform random in [min, max). */
function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

/** Pick a random element from a non-empty array. */
function pickOne<T>(arr: ReadonlyArray<T>): T {
  return arr[Math.floor(Math.random() * arr.length)] as T
}

/**
 * Valid FSM transitions. Maps [current phase][event] → next phase.
 * Undefined entries are illegal transitions (no-ops).
 */
const TRANSITIONS: Record<MonkeyPhase, Partial<Record<MonkeyEvent, MonkeyPhase>>> = {
  hidden: { SCHEDULE: 'peeking' },
  peeking: { OBSERVE_COMPLETE: 'idle' },
  idle: {
    OBSERVE_COMPLETE: 'hiding',
    MOUSE_HOVER: 'reacting',
    CLICK: 'hiding',
  },
  reacting: { CLICK: 'hiding', HIDE_COMPLETE: 'hiding' },
  hiding: { HIDE_COMPLETE: 'cooldown' },
  cooldown: { COOLDOWN_COMPLETE: 'hidden', SCHEDULE: 'peeking' },
}

/**
 * Public interface returned by `createMonkeyManager`.
 * Uses the external-store pattern (subscribe / getState) for React integration.
 */
export interface MonkeyManager {
  getState: () => MonkeyStateSnapshot
  subscribe: (listener: () => void) => () => void
  start: () => void
  destroy: () => void
  /** Call from the renderer when the user clicks the monkey. */
  handleClick: () => void
  /** Call from the renderer when the mouse moves near the monkey edge. */
  handleMouseMove: (clientX: number, clientY: number) => void
}

/**
 * Pure-TS FSM controller + spawn scheduler.
 * No React, no DOM listeners other than a single `visibilitychange` handler.
 */
export function createMonkeyManager(
  config: Partial<MonkeyCompanionConfig> | undefined,
): MonkeyManager {
  const cfg: MonkeyCompanionConfig = {
    ...DEFAULT_COMPANION_CONFIG,
    ...config,
  }

  // --- FSM state -----------------------------------------------------------
  let phase: MonkeyPhase = 'hidden'
  let snapshot: MonkeyStateSnapshot = { phase: 'hidden', reducedMotion: false }

  // --- external store plumbing ---------------------------------------------
  const listeners = new Set<() => void>()

  // --- timing handles ------------------------------------------------------
  let scheduleTimerId: ReturnType<typeof setTimeout> | null = null
  let rafId: number | null = null
  let started = false
  let destroyed = false
  let lastBehavior: string | null = null

  // --- helpers -------------------------------------------------------------
  function clearScheduleTimer(): void {
    if (scheduleTimerId !== null) {
      clearTimeout(scheduleTimerId)
      scheduleTimerId = null
    }
  }

  function clearRaf(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function readReducedMotion(): boolean {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  // --- FSM transition engine -----------------------------------------------
  function dispatch(event: MonkeyEvent): void {
    const possible = TRANSITIONS[phase]
    const next = possible?.[event]
    if (!next) return // illegal transition — silently ignore
    onExit(phase, next, event)
    phase = next
    snapshot = { ...snapshot, phase }
    for (const l of listeners) l()
  }

  /**
   * Side-effects executed when leaving a phase. Handles scheduling,
   * spawning, and rAF management.
   */
  function onExit(_from: MonkeyPhase, to: MonkeyPhase, event: MonkeyEvent): void {
    // entering hidden — schedule next spawn
    if (to === 'hidden') {
      clearRaf()
      scheduleNextSpawn()
      return
    }

    // entering peeking — build spawn data + kick off the rAF tick
    if (to === 'peeking') {
      startPeek()
      clearRaf()
      rafId = requestAnimationFrame(tickActive)
      return
    }

    // entering hiding — compute exit timing
    if (to === 'hiding') {
      const now = performance.now()
      const rm = readReducedMotion()
      const exitMs = rm
        ? Math.min(220, rand(cfg.minPeekMs, cfg.maxPeekMs))
        : rand(cfg.minPeekMs, cfg.maxPeekMs)
      const isEscape = event === 'CLICK'
      const speedMultiplier = isEscape ? 0.5 : 1

      snapshot = {
        ...snapshot,
        phase: 'hiding',
        timestamps: snapshot.timestamps
          ? {
              ...snapshot.timestamps,
              exitAt: now,
              endAt: now + exitMs * speedMultiplier,
            }
          : undefined,
      }
      clearRaf()
      rafId = requestAnimationFrame(tickActive)
      return
    }

    // entering cooldown — schedule COOLDOWN_COMPLETE
    if (to === 'cooldown') {
      clearRaf()
      clearScheduleTimer()
      const cooldownMs = rand(cfg.cooldownMinMs, cfg.cooldownMaxMs)
      scheduleTimerId = setTimeout(() => {
        scheduleTimerId = null
        dispatch('COOLDOWN_COMPLETE')
      }, cooldownMs)
      return
    }
  }

  // --- spawn logic ---------------------------------------------------------
  function buildSpawn(
    reducedMotion: boolean,
  ): {
    character: AmbientCharacter
    side: Side
    vertical: number
    lookDir: -1 | 0 | 1
    behavior: string
    enterMs: number
    observeMs: number
    exitMs: number
  } {
    const pool = cfg.characters.filter(
      (c) => c.allowedSides === undefined || c.allowedSides.length > 0,
    )
    const character = pickOne(pool.length > 0 ? pool : cfg.characters)
    const sides: ReadonlyArray<Side> =
      character.allowedSides ?? ['left', 'right', 'top', 'bottom']
    const side = pickOne(sides)

    // Bias position toward outer 25% of each edge (near corners, never middle)
    const verticalRaw = Math.random()
    const vertical =
      verticalRaw < 0.5 ? verticalRaw * 0.5 : 0.75 + (verticalRaw - 0.5) * 0.5

    const lookDir = (pickOne([-1, 0, 0, 1]) ?? 0) as -1 | 0 | 1

    // Choose a behavior, avoiding the same one as last time
    const behavior = chooseBehavior(cfg.behaviorWeights, lastBehavior)
    lastBehavior = behavior

    const enterMs = reducedMotion
      ? Math.min(280, rand(cfg.minPeekMs, cfg.maxPeekMs))
      : rand(cfg.minPeekMs, cfg.maxPeekMs)
    const observeMs = reducedMotion
      ? 80
      : rand(cfg.minObserveMs, cfg.maxObserveMs)
    const exitMs = reducedMotion
      ? Math.min(220, rand(cfg.minPeekMs, cfg.maxPeekMs))
      : rand(cfg.minPeekMs, cfg.maxPeekMs)

    return { character, side, vertical, lookDir, behavior, enterMs, observeMs, exitMs }
  }

  function startPeek(): void {
    if (destroyed || !started) return
    if (document.hidden) return
    const now = performance.now()
    const reducedMotion = readReducedMotion()
    const s = buildSpawn(reducedMotion)

    const enterAt = now
    const observeAt = enterAt + s.enterMs
    const exitAt = observeAt + s.observeMs
    const endAt = exitAt + s.exitMs

    snapshot = {
      phase: 'peeking',
      id: `${now.toFixed(0)}-${Math.floor(Math.random() * 1e6)}`,
      character: s.character,
      side: s.side,
      vertical: s.vertical,
      behavior: s.behavior as MonkeyStateSnapshot['behavior'],
      lookDir: s.lookDir,
      timestamps: { enterAt, observeAt, exitAt, endAt },
      reducedMotion,
    }
  }

  // --- rAF tick loop (active while peeking/hiding) -------------------------
  function tickActive(): void {
    if (destroyed) return
    const now = performance.now()

    if (phase === 'peeking' && snapshot.timestamps) {
      if (now >= snapshot.timestamps.observeAt) {
        dispatch('OBSERVE_COMPLETE')
        // dispatch changed phase — schedule next frame for the new phase
        rafId = requestAnimationFrame(tickActive)
        return
      }
      for (const l of listeners) l()
      rafId = requestAnimationFrame(tickActive)
      return
    }

    if (phase === 'idle' && snapshot.timestamps) {
      if (now >= snapshot.timestamps.exitAt) {
        dispatch('OBSERVE_COMPLETE')
        rafId = requestAnimationFrame(tickActive)
        return
      }
      for (const l of listeners) l()
      rafId = requestAnimationFrame(tickActive)
      return
    }

    if (phase === 'hiding' && snapshot.timestamps) {
      if (now >= snapshot.timestamps.endAt) {
        dispatch('HIDE_COMPLETE')
        rafId = requestAnimationFrame(tickActive)
        return
      }
      for (const l of listeners) l()
      rafId = requestAnimationFrame(tickActive)
      return
    }

    if (phase === 'reacting' && snapshot.timestamps) {
      if (now >= snapshot.timestamps.endAt) {
        dispatch('HIDE_COMPLETE')
        rafId = requestAnimationFrame(tickActive)
        return
      }
      for (const l of listeners) l()
      rafId = requestAnimationFrame(tickActive)
      return
    }

    // Phase is hidden/cooldown — stop ticking, scheduler handles re-entry
    rafId = null
  }

  // --- scheduling ----------------------------------------------------------
  function scheduleNextSpawn(): void {
    if (destroyed || !started) return
    if (document.hidden) return
    clearScheduleTimer()
    const delay = rand(cfg.minIntervalMs, cfg.maxIntervalMs)
    scheduleTimerId = setTimeout(() => {
      scheduleTimerId = null
      dispatch('SCHEDULE')
    }, delay)
  }

  // --- mouse interaction ---------------------------------------------------
  function handleClick(): void {
    if (phase !== 'idle' && phase !== 'reacting') return
    dispatch('CLICK')
  }

  function handleMouseMove(clientX: number, clientY: number): void {
    if (phase !== 'idle' || !snapshot.side) return
    const { side, vertical } = snapshot
    const { hoverProximityPx: px } = cfg
    const w = snapshot.character?.size.width ?? 130
    const h = snapshot.character?.size.height ?? 144

    let nearEdge = false
    switch (side) {
      case 'left':
        nearEdge = clientX < px
        break
      case 'right':
        nearEdge = clientX > window.innerWidth - px
        break
      case 'top':
        nearEdge = clientY < px
        break
      case 'bottom':
        nearEdge = clientY > window.innerHeight - px
        break
    }

    if (!nearEdge) return

    // Check if the mouse is near the monkey's position along the edge
    if (side === 'left' || side === 'right') {
      const monkeyY = vertical! * (window.innerHeight - h)
      if (Math.abs(clientY - (monkeyY + h / 2)) < px) {
        dispatch('MOUSE_HOVER')
      }
    } else {
      const monkeyX = vertical! * (window.innerWidth - w)
      if (Math.abs(clientX - (monkeyX + w / 2)) < px) {
        dispatch('MOUSE_HOVER')
      }
    }
  }

  // --- visibility handling -------------------------------------------------
  function handleVisibility(): void {
    if (destroyed || !started) return
    if (document.hidden) {
      clearScheduleTimer()
      clearRaf()
      if (phase !== 'hidden' && phase !== 'cooldown') {
        phase = 'hidden'
        snapshot = { phase: 'hidden', reducedMotion: snapshot.reducedMotion }
        for (const l of listeners) l()
      }
    } else {
      if (phase === 'hidden') {
        scheduleNextSpawn()
      }
    }
  }

  // --- public API ----------------------------------------------------------
  return {
    getState: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    start() {
      if (destroyed || started) return
      started = true
      document.addEventListener('visibilitychange', handleVisibility)
      scheduleNextSpawn()
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      started = false
      clearScheduleTimer()
      clearRaf()
      document.removeEventListener('visibilitychange', handleVisibility)
      listeners.clear()
    },
    handleClick,
    handleMouseMove,
  }
}
