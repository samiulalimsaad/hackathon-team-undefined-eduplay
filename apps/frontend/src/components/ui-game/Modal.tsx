import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { modalPop } from '../../lib/motion/variants'
import { cn } from './cn'

interface ModalProps {
  open: boolean
  children: ReactNode
  className?: string
  labelledBy?: string
}

/** AnimatePresence-based modal shell (backdrop + glass panel). Used by ResultsScreen and other dialogs. */
export function Modal({ open, children, className, labelledBy }: ModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            variants={modalPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'w-full max-w-sm rounded-2xl border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood shadow-[inset_0_2px_0_rgb(255,255,255/0.25),inset_0_-2px_0_rgb(0,0,0/0.2),0_20px_40px_rgb(0,0,0/0.3)]',
              className,
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
