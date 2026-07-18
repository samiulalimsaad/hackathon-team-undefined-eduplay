import type { AmbientCharacter, Side } from './ambientCharacters'

/**
 * Public configuration for the ambient-character scheduler. All values have
 * sensible defaults — pass only the fields you want to override.
 */
export interface MonkeyConfig {
  /** Master switch. The React layer also gates this on a user pref. */
  enabled: boolean
  /** Lower bound for the gap between spawns (ms). */
  minIntervalMs: number
  /** Upper bound for the gap between spawns (ms). */
  maxIntervalMs: number
  /** Lower bound for the enter/exit tween duration (ms). */
  minPeekMs: number
  /** Upper bound for the enter/exit tween duration (ms). */
  maxPeekMs: number
  /** Lower bound for the "at peak, observing" duration (ms). */
  minObserveMs: number
  /** Upper bound for the "at peak, observing" duration (ms). */
  maxObserveMs: number
  /**
   * 0–1 chance per micro-anim slot during the observe phase. Keep low
   * (<0.5) so micro-anims feel like a rare twitch, not a constant wiggle.
   */
  microAnimRate: number
  /** Pool of characters the scheduler can pick from on each spawn. */
  characters: ReadonlyArray<AmbientCharacter>
}

/** Sensible defaults — quiet, surprising, never busy. */
export const DEFAULT_MONKEY_CONFIG: MonkeyConfig = {
  enabled: true,
  minIntervalMs: 30_000,
  maxIntervalMs: 40_000,
  minPeekMs: 1200,
  maxPeekMs: 2200,
  minObserveMs: 1500,
  maxObserveMs: 3500,
  microAnimRate: 0.45,
  characters: [],
}

/** Public state of the engine — what React subscribes to. */
export type MonkeyState =
  | { kind: 'idle' }
  | {
      kind: 'active'
      /** Unique id for this spawn — used as the React `key` for AnimatePresence. */
      id: string
      character: AmbientCharacter
      side: Side
      /** 0–1 normalized position along the chosen side. */
      vertical: number
      /** `performance.now()` ms timestamp when the enter tween starts. */
      enterAt: number
      /** `performance.now()` ms timestamp when the enter tween ends / observe begins. */
      observeAt: number
      /** `performance.now()` ms timestamp when the observe phase ends / exit begins. */
      exitAt: number
      /** `performance.now()` ms timestamp when the exit phase ends. */
      endAt: number
      /** Horizontal look direction, in the character's local frame. -1 = away, +1 = toward. */
      lookDir: -1 | 0 | 1
      /** Whether this spawn will trigger a brief eye-blink micro-anim. */
      willBlink: boolean
      /** Mirrors the React layer's reduced-motion preference, snapshotted at spawn time. */
      reducedMotion: boolean
    }

/** Subscribable store handle returned by `createMonkeyEngine`. */
export interface MonkeyEngine {
  getState: () => MonkeyState
  subscribe: (listener: () => void) => () => void
  /**
   * Start the scheduler. Idempotent. Call once after the engine is mounted.
   * Listens to `visibilitychange` to pause/resume.
   */
  start: () => void
  /**
   * Stop the scheduler, cancel any pending timers / rAF, and remove
   * listeners. Idempotent. Safe to call multiple times.
   */
  destroy: () => void
}

/** Uniform random in [min, max). `Math.random` is fine — this runs outside render. */
function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

/** Pick a random element from a non-empty array. */
function pickOne<T>(arr: ReadonlyArray<T>, rng: () => number = Math.random): T {
  return arr[Math.floor(rng() * arr.length)] as T
}

/**
 * Build the engine. Pure TS, no React, no DOM listeners other than a single
 * `visibilitychange` handler while started. The returned object is meant to
 * be held in a `useRef` and torn down in a `useEffect` cleanup.
 */
export function createMonkeyEngine(config: MonkeyConfig): MonkeyEngine {
  // Snapshot so the rest of the engine can stay non-reactive.
  const cfg: MonkeyConfig = {
    ...DEFAULT_MONKEY_CONFIG,
    ...config,
  }

  // --- external store plumbing ---------------------------------------------
  let state: MonkeyState = { kind: 'idle' }
  const listeners = new Set<() => void>()

  function setState(next: MonkeyState): void {
    // Identity check is enough — we only ever produce a new object on a
    // spawn or on return-to-idle, never mutate in place.
    if (next === state) return
    state = next
    for (const l of listeners) l()
  }

  // --- timing handles ------------------------------------------------------
  let spawnTimerId: ReturnType<typeof setTimeout> | null = null
  let rafId: number | null = null
  let started = false
  let destroyed = false

  // --- scheduling helpers --------------------------------------------------
  function clearSpawnTimer(): void {
    if (spawnTimerId !== null) {
      clearTimeout(spawnTimerId)
      spawnTimerId = null
    }
  }

  function clearRaf(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  /**
   * Compute the next spawn's full timing schedule. Returns timestamps
   * (relative to a `now` reference) plus the random side/character/look
   * decisions for this spawn.
   */
  function buildSpawn(now: number, reducedMotion: boolean) {
    const pool = cfg.characters.filter(
      (c) => c.allowedSides === undefined || c.allowedSides.length > 0,
    )
    const character = pickOne(pool.length > 0 ? pool : cfg.characters)
    const sides: ReadonlyArray<Side> =
      character.allowedSides ?? ['left', 'right', 'top', 'bottom']
    const side = pickOne(sides)
    // Bias the position to the outer 25% of each edge (near the corners)
    // so the monkey never appears in the middle of an edge. Splits the
    // uniform [0,1] draw into two halves and remaps each to a corner band.
    const verticalRaw = Math.random()
    const vertical =
      verticalRaw < 0.5 ? verticalRaw * 0.5 : 0.75 + (verticalRaw - 0.5) * 0.5
    const lookDir = (pickOne([-1, 0, 0, 1]) ?? 0) as -1 | 0 | 1
    const willBlink = Math.random() < 0.6

    // Reduced motion compresses everything: shorter tween, same delight.
    const enterMs = reducedMotion
      ? Math.min(280, rand(cfg.minPeekMs, cfg.maxPeekMs))
      : rand(cfg.minPeekMs, cfg.maxPeekMs)
    const observeMs = reducedMotion
      ? 80
      : rand(cfg.minObserveMs, cfg.maxObserveMs)
    const exitMs = reducedMotion
      ? Math.min(220, rand(cfg.minPeekMs, cfg.maxPeekMs))
      : rand(cfg.minPeekMs, cfg.maxPeekMs)

    const enterAt = now
    const observeAt = enterAt + enterMs
    const exitAt = observeAt + observeMs
    const endAt = exitAt + exitMs

    return {
      character,
      side,
      vertical,
      lookDir,
      willBlink,
      enterAt,
      observeAt,
      exitAt,
      endAt,
    }
  }

  /**
   * The rAF loop only ticks while a spawn is `active`. It does three jobs:
   *   1. flip state.kind back to 'idle' once the exit window has elapsed;
   *   2. schedule the next spawn timer on exit (so we don't have a second
   *      timer running in parallel);
   *   3. emit snapshot updates each frame so the renderer can drive its
   *      animations from a single `performance.now()` source if it wants
   *      to (we instead drive motion via framer-motion duration values,
   *      but the subscription keeps it correct under strict mode).
   */
  function tickActive(): void {
    if (destroyed) return
    const now = performance.now()
    const s = state
    if (s.kind !== 'active') {
      rafId = null
      return
    }
    if (now >= s.endAt) {
      // Exit complete — return to idle and schedule the next spawn.
      rafId = null
      setState({ kind: 'idle' })
      scheduleNextSpawn()
      return
    }
    // Mid-flight: re-publish the same state identity so subscribers
    // can still use snapshot equality checks; nothing to do.
    for (const l of listeners) l()
    rafId = requestAnimationFrame(tickActive)
  }

  function scheduleNextSpawn(): void {
    if (destroyed || !started) return
    if (document.hidden) return // wait for visibility
    clearSpawnTimer()
    const delay = rand(cfg.minIntervalMs, cfg.maxIntervalMs)
    spawnTimerId = setTimeout(spawn, delay)
  }

  function spawn(): void {
    if (destroyed || !started) return
    if (document.hidden) {
      // Tab got hidden between the timer firing and us running — wait.
      return
    }
    const now = performance.now()
    const reducedMotion = readReducedMotion()
    const s = buildSpawn(now, reducedMotion)
    setState({
      kind: 'active',
      id: `${now.toFixed(0)}-${Math.floor(Math.random() * 1e6)}`,
      character: s.character,
      side: s.side,
      vertical: s.vertical,
      enterAt: s.enterAt,
      observeAt: s.observeAt,
      exitAt: s.exitAt,
      endAt: s.endAt,
      lookDir: s.lookDir,
      willBlink: s.willBlink,
      reducedMotion,
    })
    // Drive the active phase.
    if (rafId !== null) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(tickActive)
  }

  // --- visibility handling -------------------------------------------------
  function handleVisibility(): void {
    if (destroyed || !started) return
    if (document.hidden) {
      // Pause: drop any pending timer and any active rAF. The current
      // spawn, if any, is forgotten — it'll be rescheduled on return.
      clearSpawnTimer()
      clearRaf()
      if (state.kind === 'active') setState({ kind: 'idle' })
    } else {
      // Visible: schedule a fresh next spawn (don't resume mid-flight).
      scheduleNextSpawn()
    }
  }

  // --- reduced-motion reading ---------------------------------------------
  // The React layer is the source of truth for reduced motion — it sets
  // `MotionConfigProvider` from the same `useReducedMotion()` hook. We
  // read the live media query here as a snapshot at spawn time so a
  // mid-spawn toggle doesn't yank the tween. (If the user toggles, the
  // next spawn will reflect it.)
  function readReducedMotion(): boolean {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  // --- public API ----------------------------------------------------------
  return {
    getState: () => state,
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
      clearSpawnTimer()
      clearRaf()
      document.removeEventListener('visibilitychange', handleVisibility)
      listeners.clear()
    },
  }
}

/**
 * Resolve a merged `MonkeyConfig` from a partial user override. Always
 * returns a complete config (defaults are filled in).
 */
export function resolveMonkeyConfig(
  partial: Partial<MonkeyConfig> | undefined,
): MonkeyConfig {
  return { ...DEFAULT_MONKEY_CONFIG, ...(partial ?? {}) }
}
