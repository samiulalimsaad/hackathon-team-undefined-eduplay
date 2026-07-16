import type { Transition, Variants } from 'framer-motion'

/**
 * Shared Framer Motion variants for the cosmic game UI. `MotionConfigProvider`
 * already collapses all Framer transitions to instant when reduced motion is
 * active, so these variants don't need reduced-motion branches themselves —
 * write them assuming motion is allowed.
 */

const springSnappy: Transition = { type: 'spring', stiffness: 320, damping: 26 }
const springSoft: Transition = { type: 'spring', stiffness: 200, damping: 24 }

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: springSoft },
}

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
}

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: springSoft },
}

export const cardFlip: Variants = {
  front: { rotateY: 0 },
  back: { rotateY: 180 },
}

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' } },
}

export const modalPop: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 12 },
  visible: { opacity: 1, scale: 1, y: 0, transition: springSnappy },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.15 } },
}

export const buttonTap = {
  whileHover: { scale: 1.03 },
  whileTap: { scale: 0.97 },
}

export const particleBurst: Variants = {
  hidden: { opacity: 0, scale: 0 },
  visible: (custom: { x: number; y: number; delay: number }) => ({
    opacity: [1, 1, 0],
    scale: [0, 1, 0.8],
    x: custom.x,
    y: custom.y,
    transition: { duration: 0.9, delay: custom.delay, ease: 'easeOut' },
  }),
}

export const xpBarFill: Variants = {
  initial: { width: 0 },
  animate: (pct: number) => ({
    width: `${pct}%`,
    transition: { duration: 0.8, ease: 'easeOut' },
  }),
}

export const toastSlideIn: Variants = {
  hidden: { opacity: 0, x: 40, scale: 0.95 },
  visible: { opacity: 1, x: 0, scale: 1, transition: springSnappy },
  exit: { opacity: 0, x: 40, transition: { duration: 0.2 } },
}
