import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import type { Preferences } from '@eduplay/schemas'
import { savePreferences } from '../api/usePreferences'
import { PreferencesForm } from '../components/PreferencesForm'
import { GlassPanel, GameButton } from '../components/ui-game'

/**
 * One-time onboarding wizard. Captures the user's game preferences, persists
 * them, and sends them to the topics home. The _authed gate redirects here
 * until preferences are saved.
 */
export function Onboarding() {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (prefs: Preferences) => {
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
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-display bg-gradient-to-r from-neon-violet to-neon-cyan bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
          Welcome to EduPlay
        </h1>
        <p className="text-sm text-muted">
          Tell us what you enjoy so we can personalize your games. You can change
          this anytime in Settings.
        </p>
      </div>
      <GlassPanel glow="primary" className="p-6">
        <PreferencesForm
          mode="onboarding"
          submitting={submitting}
          onSubmit={(prefs) => void handleSubmit(prefs)}
        />
        <div className="mt-4 flex justify-center">
          <GameButton
            variant="ghost"
            onClick={handleSkip}
            disabled={submitting}
          >
            Skip for now
          </GameButton>
        </div>
      </GlassPanel>
    </div>
  )
}

export default Onboarding
