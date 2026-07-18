import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { SoundManager } from './soundManager'
import { SoundManagerContext } from './soundContext'
import { useClientPrefsStore } from '../../store/clientPrefsStore'

// Native interactive elements/roles that don't already wire their own sound
// (e.g. via GameButton or a game engine's explicit play() call) get a
// generic click sound from the fallback listener below.
const INTERACTIVE_SELECTOR =
  'button, a[href], [role="button"], [role="switch"], [role="tab"], input[type="checkbox"], input[type="radio"], input[type="range"], select, summary'

export function SoundProvider({ children }: { children: ReactNode }) {
  const muted = useClientPrefsStore((s) => s.soundMuted)
  const manager = useMemo(() => new SoundManager(), [])

  useEffect(() => {
    manager.setMuted(muted)
  }, [manager, muted])

  // Global fallback: play a click sound for any interactive element that
  // didn't already trigger one of its own (game components/GameButton call
  // play() explicitly, which marks the click as handled via manualPending).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return
      if (!e.target.closest(INTERACTIVE_SELECTOR)) return
      if (manager.consumeManualPending()) return
      manager.play('button-click')
    }
    window.addEventListener('click', onClick)
    return () => window.removeEventListener('click', onClick)
  }, [manager])

  return (
    <SoundManagerContext.Provider value={manager}>
      {children}
    </SoundManagerContext.Provider>
  )
}
