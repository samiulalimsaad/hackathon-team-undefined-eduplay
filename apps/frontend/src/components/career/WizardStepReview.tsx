import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { mutate } from 'swr'
import type { CareerPathCreate } from '@eduplay/schemas'
import { createCareerPath, updateCareerPath } from '../../api/useCareerPaths'
import { useCareerPathStore } from '../../store/careerPathStore'
import { GameButton, InfoPopover } from '../ui-game'
import { CAREER_WIZARD_HELP } from './helpCopy'

/** Wizard step 3: name the path, review the selected tree, and save. */
export function WizardStepReview() {
  const title = useCareerPathStore((s) => s.title)
  const setTitle = useCareerPathStore((s) => s.setTitle)
  const selectedItems = useCareerPathStore((s) => s.selectedItems)
  const subtopicsByItem = useCareerPathStore((s) => s.subtopicsByItem)
  const pathId = useCareerPathStore((s) => s.pathId)
  const phase = useCareerPathStore((s) => s.phase)
  const error = useCareerPathStore((s) => s.error)
  const goToStep = useCareerPathStore((s) => s.goToStep)
  const toggleItem = useCareerPathStore((s) => s.toggleItem)
  const toggleSubtopic = useCareerPathStore((s) => s.toggleSubtopic)
  const addSubtopic = useCareerPathStore((s) => s.addSubtopic)
  const startSaving = useCareerPathStore((s) => s.startSaving)
  const setSaveError = useCareerPathStore((s) => s.setSaveError)
  const saveSucceeded = useCareerPathStore((s) => s.saveSucceeded)
  const reset = useCareerPathStore((s) => s.reset)
  const navigate = useNavigate()
  const [newSkillByItem, setNewSkillByItem] = useState<Record<string, string>>({})

  const handleSave = async () => {
    const payload: CareerPathCreate = {
      title: title.trim(),
      items: selectedItems.map((item) => ({
        name: item.name,
        aiGenerated: item.aiGenerated,
        subtopics: (subtopicsByItem[item.localId] ?? []).map((s) => ({
          name: s.name,
          rationale: s.rationale,
          aiGenerated: s.aiGenerated,
        })),
      })),
    }
    startSaving()
    try {
      if (pathId) {
        await updateCareerPath(pathId, payload)
        await mutate(`/api/career-paths/${pathId}`)
      } else {
        await createCareerPath(payload)
      }
      await mutate('/api/career-paths')
      saveSucceeded()
      reset()
      navigate({ to: '/grow-career' })
    } catch (err) {
      setSaveError((err as Error).message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <h2 className="font-display text-lg font-bold text-cream">Review your plan</h2>
        <InfoPopover label="Help for the Review step" {...CAREER_WIZARD_HELP.review} />
      </div>

      <div className="space-y-1">
        <label htmlFor="career-path-title" className="text-sm font-semibold text-cream">
          Title
        </label>
        <input
          id="career-path-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. My Tech Career Plan"
          autoComplete="off"
          className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream placeholder:text-cream/50 outline-none focus:border-primary"
        />
      </div>

      <div className="space-y-4">
        {selectedItems.map((item) => {
          const subtopics = subtopicsByItem[item.localId] ?? []
          return (
            <div key={item.localId} className="rounded-xl border border-wood-border/40 bg-black/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-cream">{item.name}</h3>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => toggleItem({ name: item.name, aiGenerated: item.aiGenerated })}
                  className="text-cream/50 hover:text-cream"
                >
                  ×
                </button>
              </div>
              {subtopics.length === 0 ? (
                <p className="mt-1 text-xs text-cream/50">No skills selected.</p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {subtopics.map((subtopic) => (
                    <li key={subtopic.localId} className="flex items-start justify-between gap-2 text-xs">
                      <span>
                        <span className="font-semibold text-cream/90">{subtopic.name}</span>
                        {subtopic.rationale && (
                          <span className="ml-1 text-cream/50">— {subtopic.rationale}</span>
                        )}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${subtopic.name}`}
                        onClick={() =>
                          toggleSubtopic(item.localId, {
                            name: subtopic.name,
                            rationale: subtopic.rationale,
                            aiGenerated: subtopic.aiGenerated,
                          })
                        }
                        className="shrink-0 text-cream/50 hover:text-cream"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const name = newSkillByItem[item.localId] ?? ''
                  addSubtopic(item.localId, name)
                  setNewSkillByItem((prev) => ({ ...prev, [item.localId]: '' }))
                }}
                className="mt-3 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={newSkillByItem[item.localId] ?? ''}
                  onChange={(e) =>
                    setNewSkillByItem((prev) => ({ ...prev, [item.localId]: e.target.value }))
                  }
                  placeholder="Add a skill..."
                  autoComplete="off"
                  className="w-full rounded-lg border border-wood-border/50 bg-black/20 px-2.5 py-1.5 text-xs text-cream placeholder:text-cream/50 outline-none focus:border-primary"
                />
                <GameButton
                  type="submit"
                  variant="secondary"
                  className="shrink-0 px-3 py-1.5 text-xs"
                  disabled={!(newSkillByItem[item.localId] ?? '').trim()}
                >
                  Add
                </GameButton>
              </form>
            </div>
          )
        })}
      </div>

      {phase === 'error' && error && (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">{error}</p>
      )}

      <div className="flex justify-between">
        <GameButton variant="secondary" onClick={() => goToStep('search-subtopics')}>
          Back
        </GameButton>
        <GameButton
          variant="primary"
          disabled={phase === 'saving' || title.trim().length === 0}
          onClick={() => void handleSave()}
        >
          {phase === 'saving' ? 'Saving…' : 'Save'}
        </GameButton>
      </div>
    </div>
  )
}

export default WizardStepReview
