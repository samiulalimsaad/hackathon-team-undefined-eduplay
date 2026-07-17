import type { HTMLAttributes } from 'react'
import { cn } from './cn'

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  glow?: 'none' | 'primary' | 'accent' | 'gold'
}

const BEVEL = 'inset_0_2px_0_rgb(255,255,255/0.25),inset_0_-2px_0_rgb(0,0,0/0.2)'

const glowShadow: Record<NonNullable<GlassPanelProps['glow']>, string> = {
  none: `shadow-[${BEVEL}]`,
  primary: `shadow-[${BEVEL},0_0_24px_0_rgb(var(--glow-primary)/0.45)]`,
  accent: `shadow-[${BEVEL},0_0_24px_0_rgb(var(--glow-accent)/0.45)]`,
  gold: `shadow-[${BEVEL},0_0_24px_0_rgb(var(--glow-gold)/0.45)]`,
}

/** Wood-plank surface used for cards, HUD panels, and modals. */
export function GlassPanel({
  glow = 'none',
  className,
  children,
  ...rest
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood',
        glowShadow[glow],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
