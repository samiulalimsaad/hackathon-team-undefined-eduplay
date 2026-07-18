import { motion } from 'framer-motion'

const QUEST_ICONS = ['🧠', '⚔️', '🔥'] as const
const QUEST_HINTS = [
  'How do learning puzzles treat you?',
  'Rate your combat readiness.',
  'How often do you show up to battle?',
] as const

interface QuestionHeaderProps {
  step: number
  totalSteps: number
  question: string
}

export function QuestionHeader({ step, totalSteps, question }: QuestionHeaderProps) {
  const icon = QUEST_ICONS[step] ?? '❓'
  const hint = QUEST_HINTS[step] ?? ''

  return (
    <div className="space-y-1">
      {/* Quest number */}
      <div className="flex items-center gap-2">
        <span className="text-2xl" aria-hidden>{icon}</span>
        <span className="font-display text-[10px] font-black uppercase tracking-[0.2em] text-gold">
          Quest {step + 1} of {totalSteps}
        </span>
      </div>

      {/* Question */}
      <motion.h2
        key={`q-${step}`}
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25 }}
        className="font-display text-base font-bold text-cream"
      >
        {question}
      </motion.h2>

      {/* Flavor hint */}
      <p className="text-xs text-cream/50 italic">{hint}</p>
    </div>
  )
}
