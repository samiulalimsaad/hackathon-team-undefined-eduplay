import { motion, AnimatePresence } from 'framer-motion'
import { buttonTap, portalWarp } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from './cn'

interface LaunchButtonProps {
  onClick: () => void
  disabled: boolean
  charging: boolean
  error: boolean
}

/**
 * "Mission launch" control — a sibling to GameButton, not a variant of it:
 * this needs a neon-HUD glow rim + a portal-warp charging state that
 * GameButton's wood-plank chrome isn't built to express.
 */
export function LaunchButton({ onClick, disabled, charging, error }: LaunchButtonProps) {
  const { play } = useSoundEffects()
  const reduced = useReducedMotion()

  return (
    <div className="relative inline-flex items-center justify-center">
      {!reduced && charging && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              custom={i}
              variants={portalWarp}
              initial="hidden"
              animate="visible"
              className="absolute h-16 w-16 rounded-full border-2 border-neon-cyan"
            />
          ))}
        </div>
      )}

      <motion.button
        type="button"
        disabled={disabled}
        whileHover={disabled ? undefined : buttonTap.whileHover}
        whileTap={disabled ? undefined : buttonTap.whileTap}
        onClick={() => {
          if (disabled) return
          play('launch-charge')
          onClick()
        }}
        animate={
          error ? { borderColor: 'rgb(239 68 68)' } : { borderColor: 'transparent' }
        }
        className={cn(
          'font-display relative inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-sm font-bold uppercase tracking-wide transition-all',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'disabled:cursor-not-allowed disabled:opacity-50',
          charging
            ? 'w-14 rounded-full bg-black/40 px-0 py-3'
            : 'bg-gradient-to-b from-neon-cyan to-primary text-cream shadow-glow hover:brightness-110',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {charging ? (
            <motion.span
              key="charging"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, rotate: reduced ? 0 : 360 }}
              exit={{ opacity: 0 }}
              transition={
                reduced
                  ? { duration: 0.2 }
                  : { rotate: { duration: 0.8, repeat: Infinity, ease: 'linear' } }
              }
              className="h-5 w-5 rounded-full border-2 border-t-transparent border-neon-cyan"
              aria-label="Charging"
            />
          ) : (
            <motion.span
              key="label"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Launch Mission
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
