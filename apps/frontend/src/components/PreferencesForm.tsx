import { useState } from 'react'
import {
  CATEGORIES,
  DifficultySchema,
  type Category,
  type Difficulty,
  type Preferences,
} from '@eduplay/schemas'

const DIFFICULTIES = DifficultySchema.options

/** Sensible starting point when a user has no saved prefs yet. */
export const emptyPreferences: Preferences = {
  preferredCategories: [],
  topicInterests: [],
  subtopicInterests: [],
  difficulty: 'easy',
  hints: {},
}

interface PreferencesFormProps {
  /** onboarding: first-run wizard. settings: edit profile. override: per-play. */
  mode: 'onboarding' | 'settings' | 'override'
  initial?: Preferences
  submitting?: boolean
  onSubmit: (prefs: Preferences) => void
  /** Optional secondary action, e.g. "Skip / use my defaults" in override mode. */
  onSecondary?: () => void
  secondaryLabel?: string
}

const parseList = (value: string): string[] =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

/**
 * Reusable preference capture control. The same fields power onboarding,
 * settings, and the per-play override step — only labels/actions differ by mode.
 */
export function PreferencesForm({
  mode,
  initial,
  submitting,
  onSubmit,
  onSecondary,
  secondaryLabel,
}: PreferencesFormProps) {
  const base = initial ?? emptyPreferences
  const [categories, setCategories] = useState<Category[]>(
    base.preferredCategories,
  )
  const [difficulty, setDifficulty] = useState<Difficulty>(base.difficulty)
  const [topics, setTopics] = useState(base.topicInterests.join(', '))
  const [subtopics, setSubtopics] = useState(base.subtopicInterests.join(', '))

  const toggleCategory = (c: Category) =>
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    )

  const submitLabel =
    mode === 'onboarding'
      ? 'Get started'
      : mode === 'override'
        ? 'Start game'
        : 'Save preferences'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      preferredCategories: categories,
      difficulty,
      topicInterests: parseList(topics),
      subtopicInterests: parseList(subtopics),
      hints: base.hints ?? {},
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">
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
                    : 'border-border text-muted hover:bg-surface'
                }`}
              >
                {c}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Difficulty</label>
        <div className="flex gap-2">
          {DIFFICULTIES.map((d) => {
            const active = difficulty === d
            return (
              <button
                type="button"
                key={d}
                onClick={() => setDifficulty(d)}
                aria-pressed={active}
                className={`rounded-xl border px-4 py-2 text-sm capitalize transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-muted hover:bg-surface'
                }`}
              >
                {d}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="topicInterests"
          className="text-sm font-medium text-foreground"
        >
          Topics you're interested in
          <span className="ml-1 font-normal text-muted">(comma-separated)</span>
        </label>
        <input
          id="topicInterests"
          value={topics}
          onChange={(e) => setTopics(e.target.value)}
          placeholder="css, flexbox, layout"
          className="w-full rounded-xl border border-border bg-surface/40 px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="subtopicInterests"
          className="text-sm font-medium text-foreground"
        >
          Specific subtopics
          <span className="ml-1 font-normal text-muted">(comma-separated)</span>
        </label>
        <input
          id="subtopicInterests"
          value={subtopics}
          onChange={(e) => setSubtopics(e.target.value)}
          placeholder="centering, grid gaps"
          className="w-full rounded-xl border border-border bg-surface/40 px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        {onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            disabled={submitting}
            className="rounded-xl border border-border px-4 py-2.5 text-sm text-muted hover:bg-surface disabled:opacity-50"
          >
            {secondaryLabel ?? 'Skip'}
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default PreferencesForm
