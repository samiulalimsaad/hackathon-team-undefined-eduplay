import { useState } from 'react'
import { useSWRConfig } from 'swr'
import type { Preferences } from '@eduplay/schemas'
import { savePreferences, usePreferences } from '../api/usePreferences'
import { PreferencesForm } from '../components/PreferencesForm'

/** Edit saved preferences. Changes apply to the next game you start. */
export function Settings() {
  const { data, isLoading } = usePreferences()
  const { mutate } = useSWRConfig()
  const [submitting, setSubmitting] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (prefs: Preferences) => {
    setSubmitting(true)
    setSaved(false)
    try {
      const resp = await savePreferences(prefs)
      await mutate('/api/preferences', resp, { revalidate: false })
      setSaved(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return <p className="animate-pulse text-sm text-muted">Loading…</p>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Preferences
        </h1>
        <p className="text-sm text-muted">
          These personalize the games we generate for you.
        </p>
      </div>
      {saved && (
        <p className="rounded-lg border border-green-900/60 bg-green-950/30 px-4 py-2.5 text-sm text-green-300">
          Preferences saved.
        </p>
      )}
      <PreferencesForm
        mode="settings"
        initial={data?.preferences ?? undefined}
        submitting={submitting}
        onSubmit={(prefs) => void handleSubmit(prefs)}
      />
    </div>
  )
}

export default Settings
