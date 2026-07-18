import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { SelfEvaluation } from '@eduplay/schemas'
import { GameButton, GlassPanel } from './ui-game'
import { cn } from './ui-game/cn'
import { fadeUp } from '../lib/motion/variants'
import { useSoundEffects } from '../lib/sound/useSoundEffects'
import { getScoreLabel } from '../lib/selfEvalLabels'

// eslint-disable-next-line react-refresh/only-export-components
export const QUESTIONS = [
  {
    key: 'learningProblems' as const,
    question: 'Do you face any learning difficulties?',
    levels: [
      { score: 1, description: 'I face significant learning problems. I struggle to understand the materials and need immediate help or a different approach to catch up.' },
      { score: 2, description: 'I have frequent learning difficulties, but I am slowly figuring things out. I need some guidance to overcome these hurdles.' },
      { score: 3, description: 'I have a normal learning pace. I occasionally face challenges, but nothing I can\'t handle. I am doing okay.' },
      { score: 4, description: 'I rarely face learning problems. I grasp new concepts quickly and can study quite effectively on my own.' },
      { score: 5, description: 'I have absolutely no learning problems. I understand complex topics exceptionally fast and often find the learning process effortless.' },
    ],
  },
  {
    key: 'skills' as const,
    question: 'Have skills?',
    levels: [
      { score: 1, description: 'I currently lack the necessary skills for my level. I need serious attention and training to build a foundation.' },
      { score: 2, description: 'My skills are basic and still developing. I am actively learning but not quite confident in applying them yet.' },
      { score: 3, description: 'I have an adequate skill level. I can do what is expected of me without much trouble.' },
      { score: 4, description: 'I am highly skilled. I can apply what I\'ve learned effectively and consistently produce very good results.' },
      { score: 5, description: 'My skills are exceptional and go far beyond the basic requirements. I can easily solve advanced problems and even help others learn.' },
    ],
  },
  {
    key: 'consistency' as const,
    question: 'Are you consistent with your learning?',
    levels: [
      { score: 1, description: 'I am very inconsistent with my studies. I struggle to stick to a routine, frequently procrastinate, and often leave things to the last minute. I need to seriously focus on building a daily habit.' },
      { score: 2, description: 'I try to maintain a study schedule, but I frequently break it. I am working on being more disciplined, but I still have periods where I lose focus and fall behind.' },
      { score: 3, description: 'I am moderately consistent. I follow my routine most of the time, complete my assignments when expected, and generally keep up with my studies, even if I have an occasional off day.' },
      { score: 4, description: 'I am highly consistent and reliable. I stick to a structured study routine almost every day, manage my time well, and maintain a steady, continuous pace of learning.' },
      { score: 5, description: 'I am exceptionally disciplined and consistent. Continuous learning is a deeply ingrained daily habit for me, and I stay entirely focused on my goals without ever needing outside motivation.' },
    ],
  },
] as const

interface SelfEvaluationFormProps {
  mode: 'onboarding' | 'settings'
  initial?: SelfEvaluation
  submitting?: boolean
  /** Hide the form's own submit button so the page can provide a custom one. */
  hideSubmit?: boolean
  /** DOM id applied to the <form>; lets an external submit button target it. */
  formId?: string
  onSubmit: (scores: SelfEvaluation) => void
}

/**
 * Self-assessment stepper for onboarding and settings.
 * Learners rate themselves on 3 questions using a 1-5 scale, one question per step.
 */
export function SelfEvaluationForm({
  mode,
  initial,
  submitting,
  onSubmit,
}: SelfEvaluationFormProps) {
  const { play } = useSoundEffects()
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState<SelfEvaluation>({
    learningProblems: initial?.learningProblems ?? 3,
    skills: initial?.skills ?? 3,
    consistency: initial?.consistency ?? 3,
  })

  const submitLabel = mode === 'onboarding' ? 'Continue' : 'Save self-evaluation'
  const isLastStep = step === QUESTIONS.length - 1
  const q = QUESTIONS[step]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isLastStep) return
    onSubmit(scores)
  }

  const goNext = () => {
    play('card-flip')
    setStep((s) => Math.min(s + 1, QUESTIONS.length - 1))
  }

  const goBack = () => {
    play('card-flip')
    setStep((s) => Math.max(s - 1, 0))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlassPanel glow="primary" className="flex items-center gap-3 px-4 py-3">
        <span className="font-display shrink-0 text-xs font-bold uppercase tracking-wide text-cream">
          Step {step + 1} of {QUESTIONS.length}
        </span>
        <div className="flex flex-1 gap-2">
          {QUESTIONS.map((question, i) => (
            <div
              key={question.key}
              className={cn(
                'h-2 flex-1 rounded-full transition-colors duration-300',
                i < step && 'bg-gradient-to-r from-neon-violet to-neon-violet/80 shadow-glow-sm',
                i === step && 'bg-gradient-to-r from-neon-violet to-neon-violet/80 shadow-glow animate-pulse',
                i > step && 'bg-surface-2',
              )}
            />
          ))}
        </div>
      </GlassPanel>

      <AnimatePresence mode="wait">
        <motion.fieldset
          key={q.key}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="space-y-3"
        >
          <legend className="font-display text-base font-bold text-cream">
            {q.question}
          </legend>
          <p className="text-xs text-cream/60">
            Higher score = better (1 = needs attention, 5 = exceptional)
          </p>
          <div className="space-y-2">
            {q.levels.map((level) => {
              const active = scores[q.key] === level.score
              return (
                <motion.label
                  key={level.score}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors',
                    active
                      ? 'border-primary bg-primary/10 shadow-glow-sm'
                      : 'border-wood-border/30 hover:bg-black/10',
                  )}
                >
                  <input
                    type="radio"
                    name={q.key}
                    value={level.score}
                    checked={active}
                    onChange={() => {
                      play('toggle-switch')
                      setScores((prev) => ({ ...prev, [q.key]: level.score }))
                    }}
                    className="mt-0.5 accent-primary"
                  />
                  <div>
                    <span className="text-xs font-semibold text-cream">
                      Score {level.score}
                      {active && (
                        <span className="ml-1 text-gold">
                          · {getScoreLabel(level.score)}
                        </span>
                      )}
                    </span>
                    <p className="mt-0.5 text-xs text-cream/80">
                      {level.description}
                    </p>
                  </div>
                </motion.label>
              )
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      <div className="flex justify-between">
        <GameButton
          type="button"
          variant="ghost"
          onClick={goBack}
          disabled={step === 0}
          silent
        >
          Back
        </GameButton>
        {isLastStep ? (
          <GameButton type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving…' : submitLabel}
          </GameButton>
        ) : (
          <GameButton type="button" variant="primary" onClick={goNext} silent>
            Next
          </GameButton>
        )}
      </div>
    </form>
  )
}

export default SelfEvaluationForm
