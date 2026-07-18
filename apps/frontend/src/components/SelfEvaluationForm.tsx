import { useState } from 'react'
import type { SelfEvaluation } from '@eduplay/schemas'
import { GameButton } from './ui-game'

export const QUESTIONS = [
  {
    key: 'learningProblems' as const,
    question: 'Have Student learning problems?',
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
    question: 'Is the student consistent in learning?',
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
 * Self-assessment form for onboarding and settings.
 * Students rate themselves on 3 questions using a 1-5 scale.
 */
export function SelfEvaluationForm({
  mode,
  initial,
  submitting,
  hideSubmit,
  formId,
  onSubmit,
}: SelfEvaluationFormProps) {
  const [scores, setScores] = useState<SelfEvaluation>({
    learningProblems: initial?.learningProblems ?? 3,
    skills: initial?.skills ?? 3,
    consistency: initial?.consistency ?? 3,
  })

  const submitLabel = mode === 'onboarding' ? 'Continue' : 'Save self-evaluation'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(scores)
  }

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-8">
      {QUESTIONS.map((q) => (
        <fieldset key={q.key} className="space-y-3">
          <legend className="text-sm font-medium text-cream">
            {q.question}
          </legend>
          <p className="text-xs text-cream/60">
            Higher score = better (1 = needs attention, 5 = exceptional)
          </p>
          <div className="space-y-2">
            {q.levels.map((level) => {
              const active = scores[q.key] === level.score
              return (
                <label
                  key={level.score}
                  className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors ${
                    active
                      ? 'border-primary bg-primary/10'
                      : 'border-wood-border/30 hover:bg-black/10'
                  }`}
                >
                  <input
                    type="radio"
                    name={q.key}
                    value={level.score}
                    checked={active}
                    onChange={() =>
                      setScores((prev) => ({ ...prev, [q.key]: level.score }))
                    }
                    className="mt-0.5 accent-primary"
                  />
                  <div>
                    <span className="text-xs font-semibold text-cream">
                      Score {level.score}
                    </span>
                    <p className="mt-0.5 text-xs text-cream/80">
                      {level.description}
                    </p>
                  </div>
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}

      {!hideSubmit && (
        <div className="flex justify-end">
          <GameButton type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving…' : submitLabel}
          </GameButton>
        </div>
      )}
    </form>
  )
}

export default SelfEvaluationForm
