import { AnimatePresence, motion } from 'framer-motion'
import { toastSlideIn } from '../../lib/motion/variants'

interface AchievementToastProps {
  visible: boolean
  name: string
}

/** Corner slide-in toast for badge unlocks outside the results screen. */
export function AchievementToast({ visible, name }: AchievementToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          variants={toastSlideIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-xl border border-gold/40 bg-surface/95 px-4 py-3 shadow-glow-gold backdrop-blur-md"
        >
          <span aria-hidden="true">🏅</span>
          <span className="text-sm font-medium text-foreground">
            Achievement unlocked: <span className="text-gold">{name}</span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
