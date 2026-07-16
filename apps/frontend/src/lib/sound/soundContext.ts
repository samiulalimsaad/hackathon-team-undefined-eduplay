import { createContext, useContext } from 'react'
import type { SoundManager } from './soundManager'

export const SoundManagerContext = createContext<SoundManager | null>(null)

export function useSoundManager(): SoundManager {
  const manager = useContext(SoundManagerContext)
  if (!manager) {
    throw new Error('useSoundManager must be used within a SoundProvider')
  }
  return manager
}
