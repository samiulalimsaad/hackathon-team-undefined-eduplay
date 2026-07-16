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
    'bg-primary text-primary-foreground shadow-glow-sm hover:shadow-glow border border-primary/40',
  secondary:
    'bg-surface-2 text-foreground border border-border hover:border-neon-cyan/50 hover:shadow-glow-accent',
  ghost:
    'bg-transparent text-foreground border border-border hover:bg-surface-2',
  danger:
    'bg-red-500/15 text-red-400 border border-red-500/40 hover:bg-red-500/25',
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
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-background',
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
