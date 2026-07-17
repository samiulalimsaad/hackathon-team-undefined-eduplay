import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import type { Preferences, SelfEvaluation } from '@eduplay/schemas'
import { savePreferences } from '../api/usePreferences'
import { saveSelfEvaluation } from '../api/useSelfEvaluation'
import { PreferencesForm } from '../components/PreferencesForm'
import { SelfEvaluationForm } from '../components/SelfEvaluationForm'
import { GlassPanel, GameButton } from '../components/ui-game'

/**
 * One-time onboarding wizard. Captures the user's game preferences and
 * self-evaluation, persists them, and sends them to the topics home. The
 * _authed gate redirects here until preferences are saved.
 */
export function Onboarding() {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState<'preferences' | 'selfEvaluation'>('preferences')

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

  const handleSkipSelfEvaluation = async () => {
    navigate({ to: '/' })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-display bg-gradient-to-r from-neon-violet to-neon-cyan bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
          Welcome to EduPlay
        </h1>
        <p className="text-sm text-muted">
          {step === 'preferences'
            ? 'Tell us what you enjoy so we can personalize your games. You can change this anytime in Settings.'
            : 'Rate yourself on the following to help us understand your learning needs.'}
        </p>
      </div>
      <GlassPanel glow="primary" className="p-6">
        {step === 'preferences' ? (
          <>
            <PreferencesForm
              mode="onboarding"
              submitting={submitting}
              onSubmit={(prefs) => void handlePreferencesSubmit(prefs)}
            />
            <div className="mt-4 flex justify-center">
              <GameButton
                variant="ghost"
                onClick={handleSkipPreferences}
                disabled={submitting}
              >
                Skip for now
              </GameButton>
            </div>
          </>
        ) : (
          <>
            <SelfEvaluationForm
              mode="onboarding"
              submitting={submitting}
              onSubmit={(scores) => void handleSelfEvaluationSubmit(scores)}
            />
            <div className="mt-4 flex justify-center">
              <GameButton
                variant="ghost"
                onClick={handleSkipSelfEvaluation}
                disabled={submitting}
              >
                Skip for now
              </GameButton>
            </div>
          </>
        )}
      </GlassPanel>
    </div>
  )
}

export default Onboarding
