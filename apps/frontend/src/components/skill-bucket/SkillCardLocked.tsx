import { motion } from 'framer-motion'
import { staggerItem } from '../../lib/motion/variants'
import { GlassPanel } from '../ui-game'
import type { LockedSkillResponse } from '@eduplay/schemas'

interface SkillCardLockedProps {
  skill: LockedSkillResponse
}

export function SkillCardLocked({ skill }: SkillCardLockedProps) {
  const pct = Math.round(skill.progress * 100)

  return (
    <motion.article
      variants={staggerItem}
      className="opacity-60"
      aria-label={`${skill.topicName} — Locked. ${skill.completedSubtopics} of ${skill.totalSubtopics} subtopics completed.`}
    >
      <GlassPanel className="relative overflow-hidden p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-2 border-wood-border bg-black/30 text-lg">
            🔒
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="truncate font-display text-sm font-bold text-cream/60">
              {skill.topicName}
            </h3>

            <span className="inline-block rounded-full bg-gray-600/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Locked
            </span>

            <div className="text-[10px] text-cream/50">
              {skill.completedSubtopics}/{skill.totalSubtopics} subtopics to unlock
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-700/50">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full rounded-full bg-gray-500"
            />
          </div>
          <p className="mt-1 text-right text-[10px] text-cream/40">{pct}%</p>
        </div>
      </GlassPanel>
    </motion.article>
  )
}
