import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import { motion } from 'framer-motion'
import type { Preferences, SelfEvaluation } from '@eduplay/schemas'
import { savePreferences } from '../api/usePreferences'
import { saveSelfEvaluation } from '../api/useSelfEvaluation'
import { PreferencesForm } from '../components/PreferencesForm'
import { SelfEvaluationForm } from '../components/SelfEvaluationForm'
import {
  cn,
  GameButton,
  GlassPanel,
} from '../components/ui-game'
import WoodFrameButton from '../components/ui-game/WoodFrameButton'
import bgImage from '../assets/image/bg.webp'
import {
  fadeUp,
  staggerContainer,
  staggerItem,
} from '../lib/motion/variants'

type Step = 'preferences' | 'selfEvaluation'

const STEPS: Array<{
  id: Step
  icon: string
  title: string
  blurb: string
}> = [
  {
    id: 'preferences',
    icon: '🧭',
    title: 'Choose Your Path',
    blurb:
      'Tell us what you enjoy so we can plant the right seeds in your jungle.',
  },
  {
    id: 'selfEvaluation',
    icon: '⚔️',
    title: 'Know Thyself',
    blurb:
      'Rate your current skills so we can match you with the right challenges.',
  },
]

const PRIMARY_LABEL: Record<Step, string> = {
  preferences: 'GET STARTED',
  selfEvaluation: 'ENTER JUNGLE',
}

const PRIMARY_FORM_ID: Record<Step, string> = {
  preferences: 'onboarding-prefs-form',
  selfEvaluation: 'onboarding-eval-form',
}

/**
 * One-time onboarding wizard framed as a two-quest jungle adventure.
 * The page wears the same bg.webp + dark overlay as TopicSelect so the
 * learner feels like they're already inside the game world.
 */
export function Onboarding() {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState<Step>('preferences')

  const activeIndex = STEPS.findIndex((s) => s.id === step)

  const handlePreferencesSubmit = async (prefs: Preferences) => {
    setSubmitting(true)
    try {
      const resp = await savePreferences(prefs)
      await mutate('/api/preferences', resp, { revalidate: false })
      setStep('selfEvaluation')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSelfEvaluationSubmit = async (scores: SelfEvaluation) => {
    setSubmitting(true)
    try {
      await saveSelfEvaluation(scores)
      navigate({ to: '/' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSkipPreferences = async () => {
    setSubmitting(true)
    try {
      const resp = await savePreferences({
        preferredCategories: [],
        topicInterests: [],
        subtopicInterests: [],
        hints: {},
      })
      await mutate('/api/preferences', resp, { revalidate: false })
      setStep('selfEvaluation')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSkipSelfEvaluation = () => {
    navigate({ to: '/' })
  }

  const active = STEPS[activeIndex]

  return (
    <div className="game-scrollbar relative flex h-full min-h-0 flex-col overflow-y-auto overflow-x-hidden pr-1 py-4">
      {/* Full-viewport jungle background — `fixed` so it spans the
          entire screen even though the AppShell constrains the page
          content. Layers stacked with z-index match TopicSelect. */}
      <div className="pointer-events-none fixed inset-0 -z-0">
        <img
          src={bgImage}
          alt=""
          aria-hidden
          className="h-full w-full object-cover opacity-44"
        />
        <div className="absolute inset-0 bg-[rgb(8_16_12_/_0.82)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgb(var(--neon-cyan)_/_0.10),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgb(var(--gold)_/_0.10),_transparent_28%)]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col">
        {/* Header: gold title + quest stepper */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-4 shrink-0 text-center"
        >
           

          <motion.h1
            variants={staggerItem}
            className="font-display text-3xl font-black tracking-tight sm:text-4xl"
          >
            <span className="bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-transparent [-webkit-text-stroke:1px_rgb(var(--wood-border))]">
              Welcome, Adventurer
            </span>
          </motion.h1>

          <motion.p
            variants={staggerItem}
            className="mt-1 text-sm text-cream/80"
          >
            {active.blurb}
          </motion.p>

          {/* Quest stepper: two nodes with a connecting line. */}
          <motion.ol
            variants={staggerItem}
            className="mt-3 flex items-center justify-center gap-3"
            aria-label="Onboarding progress"
          >
            {STEPS.map((s, i) => {
              const reached = i <= activeIndex
              const isActive = i === activeIndex
              return (
                <li key={s.id} className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-full border-2 font-display text-sm font-black transition-all',
                        isActive
                          ? 'border-gold bg-gradient-to-b from-gold to-glow-gold text-wood-dark shadow-[0_0_14px_rgb(var(--gold)_/_0.55),inset_0_1px_0_rgb(255,255,255/0.45)]'
                          : reached
                            ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan'
                            : 'border-wood-border/50 bg-black/20 text-cream/40',
                      )}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      {reached && !isActive ? '✓' : s.icon}
                    </div>
                    <span
                      className={cn(
                        'font-display text-[10px] font-bold uppercase tracking-wider',
                        isActive
                          ? 'text-gold'
                          : reached
                            ? 'text-neon-cyan'
                            : 'text-cream/40',
                      )}
                    >
                      {s.title}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={cn(
                        'h-0.5 w-10 rounded-full transition-colors',
                        i < activeIndex
                          ? 'bg-neon-cyan'
                          : 'bg-wood-border/50',
                      )}
                      aria-hidden
                    />
                  )}
                </li>
              )
            })}
          </motion.ol>
        </motion.div>

        {/* Form panel — scrollable inside the gold-bordered scroll area. */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex-1"
        >
          <GlassPanel
            glow="gold"
            className="flex flex-col p-5 sm:p-6"
          >
            <div className="mb-3 flex shrink-0 items-center gap-2 font-display text-xs font-black uppercase tracking-[0.24em] text-gold">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
              <span>{active.icon} {active.title}</span>
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
            </div>

            <div className="pr-1">
              {step === 'preferences' ? (
                <PreferencesForm
                  mode="onboarding"
                  submitting={submitting}
                  hideSubmit
                  formId={PRIMARY_FORM_ID.preferences}
                  onSubmit={(prefs) => void handlePreferencesSubmit(prefs)}
                />
              ) : (
                <SelfEvaluationForm
                  mode="onboarding"
                  submitting={submitting}
                  hideSubmit
                  formId={PRIMARY_FORM_ID.selfEvaluation}
                  onSubmit={(scores) => void handleSelfEvaluationSubmit(scores)}
                />
              )}
            </div>
          </GlassPanel>
        </motion.div>

        {/* CTAs — wood-framed primary + ghost skip. */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mt-2 flex shrink-0 flex-col items-center gap-3 sm:flex-row sm:justify-center"
        >
          <WoodFrameButton
            label={submitting ? 'SAVING…' : PRIMARY_LABEL[step]}
            type="submit"
            form={PRIMARY_FORM_ID[step]}
            disabled={submitting}
            aria-label={PRIMARY_LABEL[step]}
            className="scale-[1.4] origin-center"
            labelClassName="text-[8.8px] tracking-[0.18em]"
          />
          <GameButton
            variant="ghost"
            onClick={
              step === 'preferences'
                ? handleSkipPreferences
                : handleSkipSelfEvaluation
            }
            disabled={submitting}
          >
            {step === 'preferences' ? 'Skip for now' : 'Skip self-check'}
          </GameButton>
        </motion.div>
      </div>
    </div>
  )
}

export default Onboarding
