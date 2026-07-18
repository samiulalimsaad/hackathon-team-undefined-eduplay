import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion } from 'framer-motion'
import buttonBg from '../../assets/image/button-bg.webp'
import { buttonTap } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { cn } from './cn'

interface PlaqueButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onClick?: () => void
  /** Set false to skip the button-click sound. */
  silent?: boolean
  children?: ReactNode
}

/**
 * Same jungle-wood plaque as the subtopic map's back button, generalized to any label length.
 * The frame is a CSS border-image (9-slice) so the grass corners stay undistorted while only
 * the plain wood edges stretch — a straight object-fit stretch flattens the frame into a bar
 * once the button gets much wider than the source art's ~1.5:1 aspect ratio.
 */
export function PlaqueButton({
  onClick,
  silent,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: PlaqueButtonProps) {
  const { play } = useSoundEffects()

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : buttonTap.whileHover}
      whileTap={disabled ? undefined : buttonTap.whileTap}
      onClick={() => {
        if (!silent) play('button-click')
        onClick?.()
      }}
      className={cn(
        'inline-flex h-[60px] items-center justify-center whitespace-nowrap box-border',
        'transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      style={{
        borderStyle: 'solid',
        borderWidth: '30px 40px',
        borderImageSource: `url(${buttonBg})`,
        borderImageSlice: '32% 22% 34% 22%',
        borderImageRepeat: 'stretch',
      }}
      {...rest}
    >
      <span
        className={cn(
          'inline-flex h-[30px] min-w-[55%] items-center justify-center whitespace-nowrap rounded-full px-4',
          'bg-gradient-to-b from-[rgb(var(--wood-light))] via-[rgb(var(--wood))] to-[rgb(var(--wood-dark))]',
          'shadow-[0_3px_0_rgb(var(--wood-border)),inset_0_2px_0_rgb(var(--cream)_/_0.28)]',
          'font-display text-xs font-black uppercase tracking-[0.15em] text-cream [text-shadow:0_1px_0_rgb(var(--wood-border))]',
        )}
      >
        {children}
      </span>
    </motion.button>
  )
}
