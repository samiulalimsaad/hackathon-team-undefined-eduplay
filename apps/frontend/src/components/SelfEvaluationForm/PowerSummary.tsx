import { motion } from 'framer-motion'
import { GlassPanel, ProgressRing } from '../ui-game'
import { useCountUp } from '../ui-game/useCountUp'
import type { SelfEvaluation } from '@eduplay/schemas'
import { getScoreLabel } from '../../lib/selfEvalLabels'

const AXES = [
  { key: 'learningProblems' as const, label: 'Learning', icon: '🧠' },
  { key: 'skills' as const, label: 'Skills', icon: '⚔️' },
  { key: 'consistency' as const, label: 'Consistency', icon: '🔥' },
]

interface PowerSummaryProps {
  scores: SelfEvaluation
}

export function PowerSummary({ scores }: PowerSummaryProps) {
  const totalPower = Math.round(
    ((scores.learningProblems + scores.skills + scores.consistency) / 15) * 100,
  )
  const animatedPower = useCountUp(totalPower)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.15 }}
    >
      <GlassPanel glow="gold" className="space-y-5 p-6">
        {/* Title bar */}
        <div className="flex items-center gap-2 font-display text-xs font-black uppercase tracking-[0.2em] text-gold">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
          <span>Player Profile</span>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
        </div>

        {/* Power ring */}
        <div className="flex flex-col items-center gap-2">
          <ProgressRing progress={totalPower / 100} size={96} strokeWidth={6}>
            <div className="flex flex-col items-center">
              <span className="font-display text-xl font-black text-cream">{animatedPower}</span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-cream/50">Power</span>
            </div>
          </ProgressRing>
          <p className="text-xs text-cream/60">Your skills will adapt to your level.</p>
        </div>

        {/* Per-axis rings */}
        <div className="grid grid-cols-3 gap-3">
          {AXES.map((axis) => {
            const score = scores[axis.key]
            return (
              <div key={axis.key} className="flex flex-col items-center gap-1">
                <ProgressRing progress={score / 5} size={48} strokeWidth={4}>
                  <span className="font-display text-xs font-bold text-cream">{score}</span>
                </ProgressRing>
                <span className="text-[10px] text-cream/60">{axis.icon} {axis.label}</span>
                <span className="text-[9px] text-cream/40">{getScoreLabel(score)}</span>
              </div>
            )
          })}
        </div>
      </GlassPanel>
    </motion.div>
  )
}
