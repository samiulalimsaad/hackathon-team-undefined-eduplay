import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { MusicManager } from './musicManager'
import { MusicManagerContext } from './musicContext'
import { useClientPrefsStore } from '../../store/clientPrefsStore'
import bgMusic from '../../assets/audio/bg_music.mp3'
import gameStart from '../../assets/audio/game_start.mp3'
import gameFinish from '../../assets/audio/game_finish.mp3'

// Module-level singleton, deliberately not created via useMemo/useState: its
// lifecycle must be independent of React StrictMode's dev-mode mount ->
// cleanup -> mount double-invoke, which would otherwise tear down a
// freshly created <audio> element moments after creating it. It's only ever
// disposed on an actual Vite HMR reload of this module (see below), which
// creates a fresh one right after.
const manager = new MusicManager({ bgSrc: bgMusic, startSrc: gameStart, finishSrc: gameFinish })

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    manager.dispose()
  })
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const muted = useClientPrefsStore((s) => s.musicMuted)
  const volume = useClientPrefsStore((s) => s.musicVolume)

  useEffect(() => {
    manager.setVolume(volume)
  }, [volume])

  useEffect(() => {
    manager.setMuted(muted)
  }, [muted])

  useEffect(() => {
    manager.start()
    // Autoplay is blocked until a real user gesture happens on the page —
    // unlock playback (bg loop + sting element) on the first one.
    const unlock = () => manager.unlock()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // Bg music can get silently paused by the browser itself (e.g. muting then
  // unmuting the tab from Chrome's own tab-strip UI can trigger background
  // power-saving that pauses the element without calling any of our code).
  // Re-assert it whenever the tab regains visibility/focus, plus a low-freq
  // watchdog as a catch-all.
  useEffect(() => {
    const reassert = () => manager.reassertBg()
    document.addEventListener('visibilitychange', reassert)
    window.addEventListener('focus', reassert)
    const watchdog = setInterval(reassert, 4000)
    return () => {
      document.removeEventListener('visibilitychange', reassert)
      window.removeEventListener('focus', reassert)
      clearInterval(watchdog)
    }
  }, [])

  return (
    <MusicManagerContext.Provider value={manager}>
      {children}
    </MusicManagerContext.Provider>
  )
}
