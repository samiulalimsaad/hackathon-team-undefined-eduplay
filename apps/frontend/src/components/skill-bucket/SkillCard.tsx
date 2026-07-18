import { motion } from 'framer-motion'
import { staggerItem } from '../../lib/motion/variants'
import { GlassPanel, ProgressRing } from '../ui-game'
import { SkillMasteryBar } from './SkillMasteryBar'
import type { UserSkillResponse } from '@eduplay/schemas'
import { MASTERY_LEVELS } from '@eduplay/schemas'
import { cn } from '../ui-game/cn'

const STATUS_GLOW: Record<string, 'none' | 'primary' | 'accent' | 'gold'> = {
  learning: 'none',
  practicing: 'primary',
  proficient: 'primary',
  advanced: 'accent',
  expert: 'accent',
  master: 'gold',
}

const STATUS_RING: Record<string, string> = {
  learning: 'stroke-stone-400',
  practicing: 'stroke-green-400',
  proficient: 'stroke-neon-cyan',
  advanced: 'stroke-blue-400',
  expert: 'stroke-violet-400',
  master: 'stroke-gold',
}

interface SkillCardProps {
  skill: UserSkillResponse
  onToggleFavorite: (topicId: string) => void
}

export function SkillCard({ skill, onToggleFavorite }: SkillCardProps) {
  const levelInfo = MASTERY_LEVELS.find((l) => l.key === skill.status)

  return (
    <motion.article
      variants={staggerItem}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className="group"
      aria-label={`${skill.topicName} — ${levelInfo?.label ?? skill.status}, ${skill.masteryLevel}% mastery`}
    >
      <GlassPanel
        glow={STATUS_GLOW[skill.status] ?? 'none'}
        className="relative overflow-hidden p-4 transition-shadow group-hover:shadow-[0_0_20px_rgb(var(--glow-primary)/0.25)]"
      >
        <div className="flex items-start gap-3">
          <ProgressRing
            progress={skill.masteryLevel / 100}
            size={52}
            strokeWidth={4}
            className={cn(
              'shrink-0',
              `[&_.stroke-neon-cyan]:${STATUS_RING[skill.status] ?? 'stroke-neon-cyan'}`,
            )}
          >
            <span className="font-display text-xs font-bold text-cream">
              {skill.masteryLevel}
            </span>
          </ProgressRing>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate font-display text-sm font-bold text-cream">
                {skill.topicName}
              </h3>
              <button
                onClick={() => onToggleFavorite(skill.topicId)}
                className="shrink-0 text-sm transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
                aria-label={skill.favorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                {skill.favorited ? '⭐' : '☆'}
              </button>
            </div>

            <span
              className={cn(
                'inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                skill.status === 'master' && 'bg-gold/20 text-gold',
                skill.status === 'expert' && 'bg-violet-500/20 text-violet-400',
                skill.status === 'advanced' && 'bg-blue-500/20 text-blue-400',
                skill.status === 'proficient' && 'bg-neon-cyan/20 text-neon-cyan',
                skill.status === 'practicing' && 'bg-green-500/20 text-green-400',
                skill.status === 'learning' && 'bg-stone-500/20 text-stone-400',
              )}
            >
              {levelInfo?.label ?? skill.status}
            </span>

            <div className="flex items-center gap-3 text-[10px] text-cream/60">
              <span>{skill.completedSubtopics}/{skill.totalSubtopics} subtopics</span>
              <span>·</span>
              <span>{skill.totalAttempts} attempts</span>
              <span>·</span>
              <span>⚡ {skill.xpEarned} XP</span>
            </div>
          </div>
        </div>

        <SkillMasteryBar
          masteryLevel={skill.masteryLevel}
          status={skill.status}
          className="mt-3"
        />

        {skill.lastPracticedAt && (
          <p className="mt-2 text-[10px] text-cream/40">
            Last practiced {new Date(skill.lastPracticedAt).toLocaleDateString()}
          </p>
        )}
      </GlassPanel>
    </motion.article>
  )
}
