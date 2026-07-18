import { useState } from 'react'
import { motion } from 'framer-motion'
import { useSWRConfig } from 'swr'
import type { Preferences, SelfEvaluation } from '@eduplay/schemas'
import { savePreferences, usePreferences } from '../api/usePreferences'
import { saveSelfEvaluation, useSelfEvaluation } from '../api/useSelfEvaluation'
import { BackLink } from '../components/BackLink'
import { PreferencesForm } from '../components/PreferencesForm'
import { SelfEvaluationForm, PowerSummary } from '../components/SelfEvaluationForm'
import { useClientPrefsStore } from '../store/clientPrefsStore'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { GlassPanel, ToggleRow, VolumeRow } from '../components/ui-game'

/** Edit saved preferences plus client-only UI toggles (sound, reduced motion). Changes apply to the next game you start. */
export function Settings() {
  const { data, isLoading } = usePreferences()
  const { data: selfEvalData, isLoading: selfEvalLoading } = useSelfEvaluation()
  const { mutate } = useSWRConfig()
  const [submitting, setSubmitting] = useState(false)
  const [saved, setSaved] = useState(false)
  const [selfEvalSaved, setSelfEvalSaved] = useState(false)

  const soundMuted = useClientPrefsStore((s) => s.soundMuted)
  const setSoundMuted = useClientPrefsStore((s) => s.setSoundMuted)
  const musicMuted = useClientPrefsStore((s) => s.musicMuted)
  const setMusicMuted = useClientPrefsStore((s) => s.setMusicMuted)
  const musicVolume = useClientPrefsStore((s) => s.musicVolume)
  const setMusicVolume = useClientPrefsStore((s) => s.setMusicVolume)
  const reducedMotionOverride = useClientPrefsStore((s) => s.reducedMotionOverride)
  const setReducedMotionOverride = useClientPrefsStore((s) => s.setReducedMotionOverride)
  const ambientCompanions = useClientPrefsStore((s) => s.ambientCompanions)
  const setAmbientCompanions = useClientPrefsStore((s) => s.setAmbientCompanions)
  const effectiveReducedMotion = useReducedMotion()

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

  const handleSelfEvaluationSubmit = async (scores: SelfEvaluation) => {
    setSubmitting(true)
    setSelfEvalSaved(false)
    try {
      await saveSelfEvaluation(scores)
      await mutate('/api/self-evaluation')
      setSelfEvalSaved(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading || selfEvalLoading) {
    return <p className="animate-pulse text-sm text-muted">Loading…</p>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-16">
      <BackLink to="/profile" label="Back to Profile" />
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted">
          Tune the experience and personalize the games we generate for you.
        </p>
      </div>

      <GlassPanel className="divide-y divide-wood-border/40 p-5">
        <ToggleRow
          label="Sound effects"
          description="Button clicks, matches, victories, and achievement unlocks."
          checked={!soundMuted}
          onChange={(on) => setSoundMuted(!on)}
        />
        <ToggleRow
          label="Background music"
          description="Looping background music plus game-start and game-finish stings."
          checked={!musicMuted}
          onChange={(on) => setMusicMuted(!on)}
        />
        <VolumeRow volume={musicVolume} disabled={musicMuted} onChange={setMusicVolume} />
        <ToggleRow
          label="Reduce motion"
          description={
            reducedMotionOverride === null
              ? `Following your system setting (currently ${effectiveReducedMotion ? 'reduced' : 'normal'}).`
              : reducedMotionOverride
                ? 'Motion reduced — overriding your system setting.'
                : 'Motion enabled — overriding your system setting.'
          }
          checked={reducedMotionOverride ?? effectiveReducedMotion}
          onChange={(reduced) => setReducedMotionOverride(reduced)}
        />
        <ToggleRow
          label="Ambient companions"
          description="Show occasional ambient characters (e.g. the curious monkey) peeking from the screen edge."
          checked={ambientCompanions}
          onChange={(on) => setAmbientCompanions(on)}
        />
      </GlassPanel>

      {saved && (
        <p className="rounded-lg border border-green-900/60 bg-green-950/30 px-4 py-2.5 text-sm text-green-300">
          Preferences saved.
        </p>
      )}
      <GlassPanel className="p-6">
        <PreferencesForm
          mode="settings"
          initial={data?.preferences ?? undefined}
          submitting={submitting}
          onSubmit={(prefs) => void handleSubmit(prefs)}
        />
      </GlassPanel>

      {/* Self-Evaluation — Gamified */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden>⚔️</span>
          <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
            Player Profile
          </h2>
        </div>
        <p className="text-sm text-muted">
          How do you feel about your learning progress? This helps us personalize your experience.
        </p>
      </div>

      {selfEvalSaved && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-lg border border-green-900/60 bg-green-950/30 px-4 py-2.5 text-sm text-green-300"
        >
          <span className="text-base">✅</span>
          Check-in complete. Your skills will adapt to your level.
        </motion.p>
      )}

      <GlassPanel className="p-6">
        <SelfEvaluationForm
          initial={selfEvalData?.selfEvaluation ?? undefined}
          submitting={submitting}
          onSubmit={(scores) => void handleSelfEvaluationSubmit(scores)}
        />
      </GlassPanel>

      {selfEvalSaved && selfEvalData?.selfEvaluation && (
        <PowerSummary scores={selfEvalData.selfEvaluation} />
      )}
    </div>
  )
}

export default Settings
