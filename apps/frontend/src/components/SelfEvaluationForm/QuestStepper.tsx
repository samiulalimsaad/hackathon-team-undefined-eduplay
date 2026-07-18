import { motion } from 'framer-motion'
import { cn } from '../ui-game/cn'

const QUEST_STEP_ICONS = ['🧠', '⚔️', '🔥'] as const
const QUEST_STEP_LABELS = ['Learning', 'Skills', 'Consistency'] as const

interface QuestStepperProps {
  currentStep: number
  totalSteps: number
}

export function QuestStepper({ currentStep, totalSteps }: QuestStepperProps) {
  return (
    <motion.ol
      className="flex items-center justify-center gap-2"
      aria-label="Evaluation progress"
    >
      {Array.from({ length: totalSteps }).map((_, i) => {
        const reached = i <= currentStep
        const isActive = i === currentStep
        const icon = QUEST_STEP_ICONS[i] ?? '❓'
        const label = QUEST_STEP_LABELS[i] ?? `Step ${i + 1}`

        return (
          <li key={i} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <motion.div
                animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                transition={isActive ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } : {}}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 text-base font-bold transition-all',
                  isActive
                    ? 'border-gold bg-gradient-to-b from-gold to-glow-gold text-wood-dark shadow-[0_0_14px_rgb(var(--gold)_/_0.55),inset_0_1px_0_rgb(255,255,255/0.45)]'
                    : reached
                      ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan'
                      : 'border-wood-border/50 bg-black/20 text-cream/40',
                )}
                aria-current={isActive ? 'step' : undefined}
              >
                {reached && !isActive ? '✓' : icon}
              </motion.div>
              <span
                className={cn(
                  'font-display text-[10px] font-bold uppercase tracking-wider',
                  isActive ? 'text-gold' : reached ? 'text-neon-cyan' : 'text-cream/40',
                )}
              >
                {label}
              </span>
            </div>
            {i < totalSteps - 1 && (
              <div
                className={cn(
                  'mb-5 h-0.5 w-8 rounded-full transition-colors',
                  i < currentStep ? 'bg-neon-cyan' : 'bg-wood-border/50',
                )}
                aria-hidden
              />
            )}
          </li>
        )
      })}
    </motion.ol>
  )
}
