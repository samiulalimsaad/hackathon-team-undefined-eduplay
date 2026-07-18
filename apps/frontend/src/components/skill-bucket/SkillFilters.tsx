import { cn } from '../ui-game/cn'

export type SortOption = 'mastery' | 'recent' | 'name' | 'xp'

interface SkillFiltersProps {
  categories: string[]
  selectedCategory: string | null
  onSelectCategory: (cat: string | null) => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'mastery', label: 'Mastery' },
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'Name' },
  { value: 'xp', label: 'XP' },
]

export function SkillFilters({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
}: SkillFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onSelectCategory(null)}
        className={cn(
          'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
          selectedCategory === null
            ? 'border-neon-cyan/60 bg-neon-cyan/20 text-neon-cyan'
            : 'border-wood-border bg-wood-light/50 text-cream/70 hover:text-cream',
        )}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelectCategory(cat)}
          className={cn(
            'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
            selectedCategory === cat
              ? 'border-neon-cyan/60 bg-neon-cyan/20 text-neon-cyan'
              : 'border-wood-border bg-wood-light/50 text-cream/70 hover:text-cream',
          )}
        >
          {cat}
        </button>
      ))}

      <div className="ml-auto">
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="rounded-lg border border-wood-border bg-wood px-2.5 py-1 text-xs font-semibold text-cream focus:border-neon-cyan focus:outline-none"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
