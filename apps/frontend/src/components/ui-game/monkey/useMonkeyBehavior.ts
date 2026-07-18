import { useMemo } from 'react'
import { getSpriteForBehavior } from './MonkeyBehavior'
import type { MonkeyStateSnapshot } from './types'

/**
 * Hook that derives sprite key and animation config from the manager state.
 * Memoized per state.id to avoid recomputation on every frame.
 */
export function useMonkeyBehavior(state: MonkeyStateSnapshot) {
  return useMemo(() => {
    const spriteKey = getSpriteForBehavior(state.behavior)
    const isActive = state.phase === 'peeking' || state.phase === 'idle'
    const isVisible =
      state.phase === 'peeking' ||
      state.phase === 'idle' ||
      state.phase === 'hiding' ||
      state.phase === 'reacting'

    return {
      spriteKey,
      isActive,
      isVisible,
      side: state.side,
      vertical: state.vertical,
    }
  }, [state.behavior, state.phase, state.side, state.vertical])
}
