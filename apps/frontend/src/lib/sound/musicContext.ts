import { createContext, useContext } from 'react'
import type { MusicManager } from './musicManager'

export const MusicManagerContext = createContext<MusicManager | null>(null)

export function useMusicManager(): MusicManager {
  const manager = useContext(MusicManagerContext)
  if (!manager) {
    throw new Error('useMusicManager must be used within a MusicProvider')
  }
  return manager
}
