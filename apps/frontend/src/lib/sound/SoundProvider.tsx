import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { SoundManager } from './soundManager'
import { SoundManagerContext } from './soundContext'
import { useClientPrefsStore } from '../../store/clientPrefsStore'

export function SoundProvider({ children }: { children: ReactNode }) {
  const muted = useClientPrefsStore((s) => s.soundMuted)
  const manager = useMemo(() => new SoundManager(), [])

  useEffect(() => {
    manager.setMuted(muted)
  }, [manager, muted])

  return (
    <SoundManagerContext.Provider value={manager}>
      {children}
    </SoundManagerContext.Provider>
  )
}
