import { useCountUp } from './useCountUp'
import { cn } from './cn'

interface CurrencyPillProps {
  /** Total XP the pill's gem count is cosmetically derived from. */
  xp: number
  className?: string
}

/**
 * Decorative coin/gem counter. There is no real currency system in the API
 * (`ProfileResponse` only has `xp`/`level`) — this is a purely cosmetic value
 * derived from XP for game-lobby flavor, not a claim of a real currency
 * balance. Swap the derivation for a real field if/when the backend adds one.
 */
export function CurrencyPill({ xp, className }: CurrencyPillProps) {
  const gems = useCountUp(Math.floor(xp / 10))

  return (
    <span
      className={cn(
        'font-display inline-flex items-center gap-1.5 rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood px-2.5 py-1 text-xs font-bold text-gold shadow-[inset_0_1px_0_rgb(255,255,255/0.3)]',
        className,
      )}
      title="Gems (cosmetic, derived from XP)"
    >
      <span aria-hidden="true">💎</span>
      <span className="tabular-nums text-cream">{gems}</span>
    </span>
  )
}
