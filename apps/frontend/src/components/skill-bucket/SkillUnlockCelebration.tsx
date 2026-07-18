import { motion, AnimatePresence } from 'framer-motion'
import { MASTERY_LEVELS } from '@eduplay/schemas'
import type { UserSkillResponse } from '@eduplay/schemas'
import { modalPop } from '../../lib/motion/variants'

interface SkillUnlockCelebrationProps {
  skill: UserSkillResponse | null
  onClose: () => void
}

export function SkillUnlockCelebration({ skill, onClose }: SkillUnlockCelebrationProps) {
  if (!skill) return null

  const levelInfo = MASTERY_LEVELS.find((l) => l.key === skill.status)

  return (
    <AnimatePresence>
      {skill && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Skill unlocked: ${skill.topicName}`}
        >
          <motion.div
            variants={modalPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border-2 border-gold/40 bg-gradient-to-b from-wood-light to-wood p-6 text-center shadow-[0_0_40px_rgb(var(--glow-gold)/0.4)]"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
              className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-gold to-glow-gold text-4xl shadow-[0_0_24px_rgb(var(--glow-gold)/0.5)]"
            >
              🎉
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xs font-semibold uppercase tracking-widest text-gold"
            >
              Skill Unlocked
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-2 font-display text-xl font-bold text-cream"
            >
              {skill.topicName}
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-3 inline-block rounded-full bg-neon-cyan/20 px-4 py-1 text-sm font-bold text-neon-cyan"
            >
              {levelInfo?.label} — {skill.masteryLevel}%
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 flex items-center justify-center gap-4 text-xs text-cream/70"
            >
              <span>⚡ {skill.xpEarned} XP</span>
              <span>·</span>
              <span>{skill.completedSubtopics}/{skill.totalSubtopics} subtopics</span>
            </motion.div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              onClick={onClose}
              className="mt-6 rounded-lg bg-gradient-to-b from-gold to-glow-gold px-6 py-2 font-display text-sm font-bold text-wood-dark shadow-[0_0_12px_rgb(var(--glow-gold)/0.4)] transition-transform hover:scale-105 active:scale-95"
            >
              Awesome!
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
