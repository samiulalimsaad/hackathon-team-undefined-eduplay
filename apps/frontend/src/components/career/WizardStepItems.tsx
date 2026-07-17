import { useCareerPathStore } from '../../store/careerPathStore'
import { ChipMultiSelect, GameButton, InfoPopover, SearchInput } from '../ui-game'
import { CAREER_WIZARD_HELP } from './helpCopy'

/** Wizard step 1: search for career items (roles/industries) and select one or more. */
export function WizardStepItems() {
  const itemSearchQuery = useCareerPathStore((s) => s.itemSearchQuery)
  const itemSearchResults = useCareerPathStore((s) => s.itemSearchResults)
  const itemSearchLoading = useCareerPathStore((s) => s.itemSearchLoading)
  const itemSearchError = useCareerPathStore((s) => s.itemSearchError)
  const selectedItems = useCareerPathStore((s) => s.selectedItems)
  const setItemSearchQuery = useCareerPathStore((s) => s.setItemSearchQuery)
  const runItemSearch = useCareerPathStore((s) => s.runItemSearch)
  const toggleItem = useCareerPathStore((s) => s.toggleItem)
  const goToStep = useCareerPathStore((s) => s.goToStep)

  const selectedNames = selectedItems.map((item) => item.name)

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-cream">Which careers interest you?</h2>
          <InfoPopover label="Help for the Careers step" {...CAREER_WIZARD_HELP.items} />
        </div>
        <p className="text-sm text-cream/60">Search for roles or industries and pick as many as you like.</p>
      </div>

      <SearchInput
        value={itemSearchQuery}
        onChange={setItemSearchQuery}
        onSearch={(q) => void runItemSearch(q)}
        loading={itemSearchLoading}
        placeholder="Search career paths, roles, industries..."
        aria-label="Search career items"
      />

      {itemSearchError && (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {itemSearchError}
        </p>
      )}

      <ChipMultiSelect
        options={itemSearchResults.map((s) => ({ id: s.name, label: s.name }))}
        selectedIds={selectedNames}
        onToggle={(name) => toggleItem({ name, aiGenerated: true })}
        loading={itemSearchLoading}
        emptyLabel="Search above to see AI-suggested careers"
      />

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-cream/80">Selected ({selectedItems.length})</h3>
        {selectedItems.length === 0 ? (
          <p className="text-sm text-cream/50">No careers selected yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedItems.map((item) => (
              <span
                key={item.localId}
                className="inline-flex items-center gap-1.5 rounded-full border border-neon-cyan/60 bg-neon-cyan/20 px-3 py-1.5 text-xs font-semibold text-neon-cyan"
              >
                {item.name}
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => toggleItem({ name: item.name, aiGenerated: item.aiGenerated })}
                  className="text-neon-cyan/70 hover:text-neon-cyan"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <GameButton
          variant="primary"
          disabled={selectedItems.length === 0}
          onClick={() => goToStep('search-subtopics')}
        >
          Next
        </GameButton>
      </div>
    </div>
  )
}

export default WizardStepItems
