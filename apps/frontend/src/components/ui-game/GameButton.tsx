import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { buttonTap } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface GameButtonProps {
  variant?: Variant
  icon?: ReactNode
  onClick?: () => void
  /** Set false to skip the button-click sound (e.g. for toggle switches with their own sound). */
  silent?: boolean
  className?: string
  children?: ReactNode
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  'aria-label'?: string
  title?: string
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-wood-light to-wood text-cream border-2 border-wood-border shadow-[inset_0_2px_0_rgb(255,255,255/0.3),0_4px_0_0_rgb(var(--wood-border))] hover:brightness-110 active:translate-y-1 active:shadow-[inset_0_2px_0_rgb(255,255,255/0.3),0_1px_0_0_rgb(var(--wood-border))]',
  secondary:
    'bg-gradient-to-b from-primary to-success text-cream border-2 border-wood-border shadow-[inset_0_2px_0_rgb(255,255,255/0.3),0_4px_0_0_rgb(var(--wood-border))] hover:brightness-110 active:translate-y-1 active:shadow-[inset_0_2px_0_rgb(255,255,255/0.3),0_1px_0_0_rgb(var(--wood-border))]',
  ghost:
    'bg-black/10 text-cream border-2 border-wood-border/50 hover:bg-black/20 hover:border-wood-border',
  danger:
    'bg-gradient-to-b from-red-500 to-red-700 text-cream border-2 border-red-900 shadow-[inset_0_2px_0_rgb(255,255,255/0.25),0_4px_0_0_rgb(127,29,29)] hover:brightness-110 active:translate-y-1 active:shadow-[inset_0_2px_0_rgb(255,255,255/0.25),0_1px_0_0_rgb(127,29,29)]',
}

/** Premium game button: depth, glow, press feedback, wired to the sound stub. */
export function GameButton({
  variant = 'primary',
  icon,
  onClick,
  silent,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: GameButtonProps) {
  const { play } = useSoundEffects()

  return (
    <motion.button
      type={type}
      whileHover={disabled ? undefined : buttonTap.whileHover}
      whileTap={disabled ? undefined : buttonTap.whileTap}
      disabled={disabled}
      onClick={() => {
        if (!silent) play('button-click')
        onClick?.()
      }}
      className={cn(
        'font-display inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold uppercase tracking-wide transition-all',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </motion.button>
  )
}
