import { useState } from 'react'
import {
  CATEGORIES,
  type Category,
  type Preferences,
} from '@eduplay/schemas'
import { GameButton } from './ui-game'

/** Sensible starting point when a user has no saved prefs yet. */
const emptyPreferences: Preferences = {
  preferredCategories: [],
  topicInterests: [],
  subtopicInterests: [],
  hints: {},
}

interface PreferencesFormProps {
  /** onboarding: first-run wizard. settings: edit profile. */
  mode: 'onboarding' | 'settings'
  initial?: Preferences
  submitting?: boolean
  /** Hide the form's own submit button so the page can provide a custom one. */
  hideSubmit?: boolean
  /** DOM id applied to the <form>; lets an external submit button target it. */
  formId?: string
  onSubmit: (prefs: Preferences) => void
}

const parseList = (value: string): string[] =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

/**
 * Reusable preference capture control for onboarding and settings.
 * PlayFlow has its own inline category picker.
 */
export function PreferencesForm({
  mode,
  initial,
  submitting,
  hideSubmit,
  formId,
  onSubmit,
}: PreferencesFormProps) {
  const base = initial ?? emptyPreferences
  const [categories, setCategories] = useState<Category[]>(
    base.preferredCategories,
  )
  const [topics, setTopics] = useState(base.topicInterests.join(', '))
  const [subtopics, setSubtopics] = useState(base.subtopicInterests.join(', '))

  const toggleCategory = (c: Category) =>
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    )

  const submitLabel = mode === 'onboarding' ? 'Get started' : 'Save preferences'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      preferredCategories: categories,
      topicInterests: parseList(topics),
      subtopicInterests: parseList(subtopics),
      hints: base.hints ?? {},
    })
  }

  return (
    <form id={formId} onSubmit={handleSubmit} autoComplete="off" className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-cream">
          What kinds of games do you enjoy?
        </legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = categories.includes(c)
            return (
              <button
                type="button"
                key={c}
                onClick={() => toggleCategory(c)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-wood-border/50 text-cream/80 hover:bg-black/10'
                }`}
              >
                {c}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <label
          htmlFor="topicInterests"
          className="text-sm font-medium text-cream"
        >
          Topics you're interested in
          <span className="ml-1 font-normal text-cream/80">(comma-separated)</span>
        </label>
        <input
          id="topicInterests"
          value={topics}
          onChange={(e) => setTopics(e.target.value)}
          placeholder="css, flexbox, layout"
          autoComplete="off"
          className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-4 py-2.5 text-sm text-cream placeholder:text-cream/60 focus:border-primary focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="subtopicInterests"
          className="text-sm font-medium text-cream"
        >
          Specific subtopics
          <span className="ml-1 font-normal text-cream/80">(comma-separated)</span>
        </label>
        <input
          id="subtopicInterests"
          value={subtopics}
          onChange={(e) => setSubtopics(e.target.value)}
          placeholder="centering, grid gaps"
          autoComplete="off"
          className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-4 py-2.5 text-sm text-cream placeholder:text-cream/60 focus:border-primary focus:outline-none"
        />
      </div>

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

export default PreferencesForm
