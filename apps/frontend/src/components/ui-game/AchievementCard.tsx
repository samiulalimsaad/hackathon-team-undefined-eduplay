import { motion } from 'framer-motion'
import { staggerItem } from '../../lib/motion/variants'

interface AchievementCardProps {
  name: string
  criteria: string
}

/** Badge unlock card — stagger-animated into view, used in results/reward screens. */
export function AchievementCard({ name, criteria }: AchievementCardProps) {
  return (
    <motion.div
      variants={staggerItem}
      className="flex items-center gap-3 rounded-xl border border-gold/40 bg-gold/10 p-4 shadow-glow-gold"
    >
      <span className="text-3xl" aria-hidden="true">
        🏅
      </span>
      <div>
        <p className="font-display font-semibold text-foreground">{name}</p>
        <p className="text-xs text-muted">{criteria}</p>
      </div>
    </motion.div>
  )
}
