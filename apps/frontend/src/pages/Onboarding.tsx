import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import { motion } from 'framer-motion'
import type { Preferences } from '@eduplay/schemas'
import { savePreferences } from '../api/usePreferences'
import { PreferencesForm } from '../components/PreferencesForm'
import {
  cn,
  GameButton,
  GlassPanel,
} from '../components/ui-game'
import WoodFrameButton from '../components/ui-game/WoodFrameButton'
import {
  fadeUp,
  staggerContainer,
  staggerItem,
} from '../lib/motion/variants'

const PRIMARY_FORM_ID = 'onboarding-prefs-form'

/**
 * One-time onboarding wizard: choose your path (preferences).
 * Self-evaluation lives in Settings / PlayFlow, not here.
 */
export function Onboarding() {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()
  const [submitting, setSubmitting] = useState(false)

  const handlePreferencesSubmit = async (prefs: Preferences) => {
    setSubmitting(true)
    try {
      const resp = await savePreferences(prefs)
      await mutate('/api/preferences', resp, { revalidate: false })
      navigate({ to: '/' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSkip = async () => {
    setSubmitting(true)
    try {
      const resp = await savePreferences({
        preferredCategories: [],
        topicInterests: [],
        subtopicInterests: [],
        hints: {},
      })
      await mutate('/api/preferences', resp, { revalidate: false })
      navigate({ to: '/' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="game-scrollbar relative flex h-full min-h-0 flex-col overflow-y-auto overflow-x-hidden pr-1 py-4">
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col">
        {/* Header */}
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
            Tell us what you enjoy so we can plant the right seeds in your jungle.
          </motion.p>

          {/* Single-step quest badge */}
          <motion.div
            variants={staggerItem}
            className="mt-3 flex items-center justify-center gap-2"
          >
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full border-2 font-display text-sm font-black',
                'border-gold bg-gradient-to-b from-gold to-glow-gold text-wood-dark shadow-[0_0_14px_rgb(var(--gold)_/_0.55),inset_0_1px_0_rgb(255,255,255/0.45)]',
              )}
              aria-current="step"
            >
              🧭
            </div>
            <span className="font-display text-[10px] font-bold uppercase tracking-wider text-gold">
              Choose Your Path
            </span>
          </motion.div>
        </motion.div>

        {/* Form panel */}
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
              <span>🧭 Choose Your Path</span>
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
            </div>

            <div className="pr-1">
              <PreferencesForm
                mode="onboarding"
                submitting={submitting}
                hideSubmit
                formId={PRIMARY_FORM_ID}
                onSubmit={(prefs) => void handlePreferencesSubmit(prefs)}
              />
            </div>
          </GlassPanel>
        </motion.div>

        {/* CTAs */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mt-2 flex shrink-0 flex-col items-center gap-3 sm:flex-row sm:justify-center"
        >
          <WoodFrameButton
            label={submitting ? 'SAVING…' : 'GET STARTED'}
            type="submit"
            form={PRIMARY_FORM_ID}
            disabled={submitting}
            aria-label="Get started"
            className="scale-[1.4] origin-center"
            labelClassName="!text-[10px] tracking-[0.18em]"
          />
          <GameButton
            variant="ghost"
            onClick={handleSkip}
            disabled={submitting}
          >
            Skip for now
          </GameButton>
        </motion.div>
      </div>
    </div>
  )
}

export default Onboarding
