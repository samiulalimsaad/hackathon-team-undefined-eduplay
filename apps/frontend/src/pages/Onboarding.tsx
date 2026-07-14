import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import type { Preferences } from '@eduplay/schemas'
import { savePreferences } from '../api/usePreferences'
import { PreferencesForm } from '../components/PreferencesForm'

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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Welcome to EduPlay
        </h1>
        <p className="text-sm text-muted">
          Tell us what you enjoy so we can personalize your games. You can change
          this anytime in Settings.
        </p>
      </div>
      <PreferencesForm
        mode="onboarding"
        submitting={submitting}
        onSubmit={(prefs) => void handleSubmit(prefs)}
      />
    </div>
  )
}

export default Onboarding
