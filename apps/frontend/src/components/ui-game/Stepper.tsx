import { motion } from 'framer-motion'
import { cn } from './cn'

export interface StepperStep {
  key: string
  label: string
}

interface StepperProps {
  steps: StepperStep[]
  currentKey: string
  /** Steps the user has already reached — these plus the current step are clickable. */
  reachedKeys: string[]
  onStepClick?: (key: string) => void
}

/**
 * Horizontal progress/tab indicator with a framer-motion `layoutId` pill
 * sliding between the active step, adapted from MissionTypeSelector.tsx's
 * mode tab strip.
 */
export function Stepper({ steps, currentKey, reachedKeys, onStepClick }: StepperProps) {
  return (
    <div className="relative flex gap-1 rounded-full border border-wood-border/50 bg-black/10 p-1">
      {steps.map((step) => {
        const isCurrent = step.key === currentKey
        const isReached = reachedKeys.includes(step.key)
        const clickable = isCurrent || isReached
        return (
          <button
            key={step.key}
            type="button"
            disabled={!clickable}
            aria-current={isCurrent ? 'step' : undefined}
            onClick={() => clickable && onStepClick?.(step.key)}
            className={cn(
              'relative flex-1 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors',
              isCurrent ? 'text-primary-foreground' : 'text-cream/70',
              clickable ? 'hover:text-cream' : 'cursor-not-allowed opacity-50',
            )}
          >
            {isCurrent && (
              <motion.span
                layoutId="career-wizard-step-indicator"
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              />
            )}
            <span className="relative">{step.label}</span>
          </button>
        )
      })}
    </div>
  )
}
