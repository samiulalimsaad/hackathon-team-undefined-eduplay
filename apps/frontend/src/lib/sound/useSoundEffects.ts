import { useCallback } from 'react'
import { useSoundManager } from './soundContext'
import type { SoundEventId } from './soundManager'

/** `const { play } = useSoundEffects(); play('button-click')` */
export function useSoundEffects() {
  const manager = useSoundManager()

  const play = useCallback(
    (eventId: SoundEventId) => manager.play(eventId),
    [manager],
  )

  return { play }
}
