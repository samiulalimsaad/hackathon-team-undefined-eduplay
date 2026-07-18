import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { useClientPrefsStore } from '../../../store/clientPrefsStore'
import { monkeyCharacter } from '../ambientCharacters'
import { createMonkeyManager, type MonkeyManager } from './MonkeyManager'
import type { MonkeyCompanionConfig, MonkeyStateSnapshot } from './types'

/** Stable "no manager" snapshot. */
const IDLE_SNAPSHOT: MonkeyStateSnapshot = { phase: 'hidden', reducedMotion: false }

/** Default config uses the bundled monkey. */
const DEFAULT_CONFIG: Partial<MonkeyCompanionConfig> = {
  characters: [monkeyCharacter],
}

/**
 * Hook that manages the monkey companion lifecycle.
 * Creates the manager lazily, starts/destroys it, and subscribes to state.
 *
 * Returns the current state snapshot plus interaction handlers.
 */
export function useMonkeyScheduler(config?: Partial<MonkeyCompanionConfig>) {
  const ambientEnabled = useClientPrefsStore((s) => s.ambientCompanions)

  const resolvedConfig = useMemo<Partial<MonkeyCompanionConfig>>(
    () => ({ ...DEFAULT_CONFIG, ...config }),
    [config],
  )

  const manager = useMemo<MonkeyManager | null>(() => {
    if (!ambientEnabled) return null
    return createMonkeyManager(resolvedConfig)
  }, [ambientEnabled, resolvedConfig])

  useEffect(() => {
    if (!manager) return
    manager.start()
    return () => {
      manager.destroy()
    }
  }, [manager])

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

  return {
    state,
    manager,
    handleClick: manager?.handleClick.bind(manager),
    handleMouseMove: manager?.handleMouseMove.bind(manager),
  }
}
