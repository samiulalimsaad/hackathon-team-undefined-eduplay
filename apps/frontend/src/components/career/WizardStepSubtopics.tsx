import { useEffect } from 'react'
import { useCareerPathStore } from '../../store/careerPathStore'
import { ChipMultiSelect, GameButton, InfoPopover, SearchInput, cn } from '../ui-game'
import { CAREER_WIZARD_HELP } from './helpCopy'

/** Wizard step 2: for each selected career item, search for and select skills/subtopics. */
export function WizardStepSubtopics() {
  const selectedItems = useCareerPathStore((s) => s.selectedItems)
  const subtopicsByItem = useCareerPathStore((s) => s.subtopicsByItem)
  const activeItemLocalId = useCareerPathStore((s) => s.activeItemLocalId)
  const subtopicSearchQuery = useCareerPathStore((s) => s.subtopicSearchQuery)
  const subtopicSearchResults = useCareerPathStore((s) => s.subtopicSearchResults)
  const subtopicSearchLoading = useCareerPathStore((s) => s.subtopicSearchLoading)
  const subtopicSearchError = useCareerPathStore((s) => s.subtopicSearchError)
  const setActiveItem = useCareerPathStore((s) => s.setActiveItem)
  const setSubtopicSearchQuery = useCareerPathStore((s) => s.setSubtopicSearchQuery)
  const runSubtopicSearch = useCareerPathStore((s) => s.runSubtopicSearch)
  const toggleSubtopic = useCareerPathStore((s) => s.toggleSubtopic)
  const goToStep = useCareerPathStore((s) => s.goToStep)

  useEffect(() => {
    if (activeItemLocalId === null && selectedItems.length > 0) {
      setActiveItem(selectedItems[0].localId)
    }
  }, [activeItemLocalId, selectedItems, setActiveItem])

  const activeItem = selectedItems.find((item) => item.localId === activeItemLocalId) ?? null

  const totalSubtopics = Object.values(subtopicsByItem).reduce((sum, arr) => sum + arr.length, 0)

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-cream">Pick skills to learn</h2>
          <InfoPopover label="Help for the Skills step" {...CAREER_WIZARD_HELP.subtopics} />
        </div>
        <p className="text-sm text-cream/60">Search for skills within each career and select the ones you want.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {selectedItems.map((item) => {
          const count = subtopicsByItem[item.localId]?.length ?? 0
          const active = item.localId === activeItemLocalId
          return (
            <button
              key={item.localId}
              type="button"
              onClick={() => setActiveItem(item.localId)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                active
                  ? 'border-neon-cyan/60 bg-neon-cyan/20 text-neon-cyan'
                  : 'border-wood-border bg-wood-light/50 text-cream/70 hover:text-cream',
              )}
            >
              {item.name} ({count})
            </button>
          )
        })}
      </div>

      {activeItem ? (
        <div className="space-y-4">
          <SearchInput
            value={subtopicSearchQuery}
            onChange={setSubtopicSearchQuery}
            onSearch={(q) => void runSubtopicSearch(activeItem.name, q)}
            loading={subtopicSearchLoading}
            placeholder={`Search skills for ${activeItem.name}...`}
            aria-label={`Search skills for ${activeItem.name}`}
          />

          {subtopicSearchError && (
            <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
              {subtopicSearchError}
            </p>
          )}

          <ChipMultiSelect
            options={subtopicSearchResults.map((s) => ({ id: s.name, label: s.name, sublabel: s.rationale }))}
            selectedIds={(subtopicsByItem[activeItem.localId] ?? []).map((s) => s.name)}
            onToggle={(name) => {
              const found = subtopicSearchResults.find((s) => s.name === name)
              if (found) {
                toggleSubtopic(activeItem.localId, {
                  name: found.name,
                  rationale: found.rationale,
                  aiGenerated: true,
                })
              }
            }}
            loading={subtopicSearchLoading}
            emptyLabel="Search above to see suggested skills"
          />
        </div>
      ) : (
        <p className="text-sm text-cream/60">Select a career above to search for skills.</p>
      )}

      <div className="flex justify-between">
        <GameButton variant="secondary" onClick={() => goToStep('search-items')}>
          Back
        </GameButton>
        <GameButton variant="primary" disabled={totalSubtopics < 1} onClick={() => goToStep('review')}>
          Next
        </GameButton>
      </div>
    </div>
  )
}

export default WizardStepSubtopics
