import { cn } from './cn'

export interface ChipMultiSelectOption {
  id: string
  label: string
  sublabel?: string
}

interface ChipMultiSelectProps {
  options: ChipMultiSelectOption[]
  selectedIds: string[]
  onToggle: (id: string) => void
  loading?: boolean
  emptyLabel?: string
}

/**
 * Generalizes SkillFilters.tsx's pill-toggle pattern into a reusable
 * multiselect: rounded pill buttons with an active/selected state, an
 * optional dimmer sublabel line (e.g. subtopic rationale), animate-pulse
 * skeleton placeholders while loading, and an empty-state message.
 */
export function ChipMultiSelect({
  options,
  selectedIds,
  onToggle,
  loading = false,
  emptyLabel = 'No results — try searching',
}: ChipMultiSelectProps) {
  if (loading) {
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-24 animate-pulse rounded-full border border-wood-border/40 bg-wood-light/30"
          />
        ))}
      </div>
    )
  }

  if (options.length === 0) {
    return <p className="text-sm text-cream/60">{emptyLabel}</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = selectedIds.includes(option.id)
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onToggle(option.id)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-left text-xs font-semibold transition-colors',
              selected
                ? 'border-neon-cyan/60 bg-neon-cyan/20 text-neon-cyan'
                : 'border-wood-border bg-wood-light/50 text-cream/70 hover:text-cream',
            )}
          >
            <span className="block">{option.label}</span>
            {option.sublabel && (
              <span className="block text-[0.65rem] font-normal text-cream/50">
                {option.sublabel}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
