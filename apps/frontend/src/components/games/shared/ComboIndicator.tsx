import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSoundEffects } from '../../../lib/sound/useSoundEffects'

interface ComboIndicatorProps {
  combo: number
  visible: boolean
}

/** Floating combo streak indicator — appears briefly on consecutive matches. Any engine with a combo/streak concept can use this. */
export function ComboIndicator({ combo, visible }: ComboIndicatorProps) {
  const [show, setShow] = useState(false)
  const { play } = useSoundEffects()

  useEffect(() => {
    if (visible && combo >= 2) {
      // Flash-then-auto-hide on combo change; the timed dismissal below needs
      // `show` as real state, so this is a deliberate exception.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShow(true)
      play('combo')
      const timer = setTimeout(() => setShow(false), 1200)
      return () => clearTimeout(timer)
    }
    setShow(false)
    // play() is stable (see useSoundEffects); omitting it keeps this effect
    // scoped to combo/visible changes only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, combo])

  return (
    <AnimatePresence>
      {show && combo >= 2 && (
        <motion.div
          aria-live="polite"
          aria-atomic="true"
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2"
        >
          <div className="rounded-full border border-neon-cyan/40 bg-neon-cyan/15 px-3 py-1 text-sm font-bold text-neon-cyan shadow-glow-accent backdrop-blur-sm">
            {combo}x Combo!
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
