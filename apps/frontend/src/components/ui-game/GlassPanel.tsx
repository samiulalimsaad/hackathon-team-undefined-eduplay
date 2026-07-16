import type { HTMLAttributes } from 'react'
import { cn } from './cn'

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  glow?: 'none' | 'primary' | 'accent' | 'gold'
}

const glowClasses: Record<NonNullable<GlassPanelProps['glow']>, string> = {
  none: '',
  primary: 'shadow-glow-sm',
  accent: 'shadow-glow-accent',
  gold: 'shadow-glow-gold',
}

/** Frosted glass / neon-border surface used for cards, HUD panels, and modals. */
export function GlassPanel({
  glow = 'none',
  className,
  children,
  ...rest
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border/60 bg-surface/60 backdrop-blur-md',
        glowClasses[glow],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
