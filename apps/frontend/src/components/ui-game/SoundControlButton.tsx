import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClientPrefsStore } from '../../store/clientPrefsStore'
import { modalPop } from '../../lib/motion/variants'
import { GlassPanel } from './GlassPanel'
import { ToggleRow } from './ToggleRow'
import { VolumeRow } from './VolumeRow'

/** Global floating button (bottom-right, every route) that opens a popover for sound/music mute + volume, backed by the same clientPrefsStore Settings uses. */
export function SoundControlButton() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const soundMuted = useClientPrefsStore((s) => s.soundMuted)
  const setSoundMuted = useClientPrefsStore((s) => s.setSoundMuted)
  const musicMuted = useClientPrefsStore((s) => s.musicMuted)
  const setMusicMuted = useClientPrefsStore((s) => s.setMusicMuted)
  const musicVolume = useClientPrefsStore((s) => s.musicVolume)
  const setMusicVolume = useClientPrefsStore((s) => s.setMusicVolume)

  const allMuted = soundMuted && musicMuted

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="fixed bottom-4 right-4 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            variants={modalPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute bottom-14 right-0 w-72"
          >
            <GlassPanel className="divide-y divide-wood-border/40 p-4 shadow-glow-gold backdrop-blur-md">
              <ToggleRow
                label="Sound effects"
                description="Button clicks, matches, victories, and achievement unlocks."
                checked={!soundMuted}
                onChange={(on) => setSoundMuted(!on)}
              />
              <ToggleRow
                label="Background music"
                description="Looping background music plus game-start and game-finish stings."
                checked={!musicMuted}
                onChange={(on) => setMusicMuted(!on)}
              />
              <VolumeRow volume={musicVolume} disabled={musicMuted} onChange={setMusicVolume} />
            </GlassPanel>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={allMuted ? 'Sound is muted, open sound settings' : 'Open sound settings'}
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood text-cream shadow-[inset_0_1px_0_rgb(255,255,255/0.3),0_2px_8px_rgb(0,0,0/0.4),0_0_12px_rgb(var(--glow-gold)/0.35)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {allMuted ? (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path d="M10.5 3.75a.75.75 0 00-1.264-.546L5.203 7H2.667a.75.75 0 00-.75.75v4.5a.75.75 0 00.75.75h2.536l4.033 3.796a.75.75 0 001.264-.546V3.75z" />
            <path d="M13.28 8.22a.75.75 0 10-1.06 1.06L13.94 11l-1.72 1.72a.75.75 0 101.06 1.06L15 12.06l1.72 1.72a.75.75 0 101.06-1.06L16.06 11l1.72-1.72a.75.75 0 10-1.06-1.06L15 9.94l-1.72-1.72z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path d="M10.5 3.75a.75.75 0 00-1.264-.546L5.203 7H2.667a.75.75 0 00-.75.75v4.5a.75.75 0 00.75.75h2.536l4.033 3.796a.75.75 0 001.264-.546V3.75z" />
            <path d="M13.06 6.94a.75.75 0 10-1.06 1.06 3 3 0 010 4.24.75.75 0 101.06 1.06 4.5 4.5 0 000-6.36zM15.5 4.5a.75.75 0 00-1.06 1.06 6.5 6.5 0 010 9.192.75.75 0 101.06 1.06 8 8 0 000-11.312z" />
          </svg>
        )}
      </button>
    </div>
  )
}

export default SoundControlButton
