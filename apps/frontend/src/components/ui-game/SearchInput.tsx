import { GameButton } from './GameButton'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  onSearch: (value: string) => void
  placeholder?: string
  loading?: boolean
  id?: string
  'aria-label'?: string
}

/**
 * Explicit-submit search box: Enter or the Search button both fire
 * `onSearch`, never a live keystroke — this app deliberately avoids
 * debounced/auto-search to keep AI generation call volume down. While
 * `loading` is true, submission is a no-op and the button is disabled,
 * guarding against duplicate in-flight requests from a double-click or a
 * stray Enter press.
 */
export function SearchInput({
  value,
  onChange,
  onSearch,
  placeholder,
  loading = false,
  id,
  'aria-label': ariaLabel,
}: SearchInputProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!loading) onSearch(value)
      }}
      className="flex items-center gap-2"
    >
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream placeholder:text-cream/50 outline-none focus:border-primary"
      />
      <GameButton type="submit" variant="secondary" disabled={loading} className="shrink-0 px-4 py-2 text-xs">
        {loading ? 'Searching…' : 'Search'}
      </GameButton>
    </form>
  )
}
