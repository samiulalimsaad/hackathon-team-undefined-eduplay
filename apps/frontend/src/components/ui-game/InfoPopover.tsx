import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { modalPop } from '../../lib/motion/variants'
import { GlassPanel } from './GlassPanel'
import { cn } from './cn'

type Lang = 'en' | 'bn'

interface InfoPopoverProps {
  titleEn: string
  titleBn: string
  bodyEn: string
  bodyBn: string
  /** Accessible label for the trigger button, e.g. "Help for the Careers step". */
  label: string
}

/** Small "(i)" trigger that opens a floating bilingual (EN/BN) help panel, anchored to the trigger. */
export function InfoPopover({ titleEn, titleBn, bodyEn, bodyBn, label }: InfoPopoverProps) {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState<Lang>('en')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={label}
        className="flex h-5 w-5 items-center justify-center rounded-full border border-wood-border/60 bg-black/20 text-[11px] font-bold text-cream/80 transition-colors hover:border-wood-border hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        i
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={modalPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute left-0 top-7 z-50 w-72"
          >
            <GlassPanel className="space-y-3 p-4 shadow-glow-gold backdrop-blur-md">
              <div className="flex gap-1 self-start rounded-full border border-wood-border/50 bg-black/20 p-1">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold transition-all',
                    lang === 'en'
                      ? 'bg-gradient-to-b from-neon-cyan to-primary text-cream shadow'
                      : 'text-cream/60 hover:text-cream',
                  )}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('bn')}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold transition-all',
                    lang === 'bn'
                      ? 'bg-gradient-to-b from-neon-cyan to-primary text-cream shadow'
                      : 'text-cream/60 hover:text-cream',
                  )}
                >
                  বাং
                </button>
              </div>

              <div className="space-y-1">
                <h4 className="font-display text-sm font-bold text-cream">
                  {lang === 'en' ? titleEn : titleBn}
                </h4>
                <p className="text-xs leading-relaxed text-cream/80">{lang === 'en' ? bodyEn : bodyBn}</p>
              </div>
            </GlassPanel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default InfoPopover
