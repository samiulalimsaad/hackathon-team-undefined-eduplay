import { useState } from 'react'
import { ENGINE_META, type Engine } from '@eduplay/schemas'
import { Modal } from '../ui-game'
import { cn } from '../ui-game/cn'

interface HowToPlayModalProps {
  engine: Engine
  open: boolean
  onClose: () => void
}

type Lang = 'en' | 'bn'

export function HowToPlayModal({ engine, open, onClose }: HowToPlayModalProps) {
  const [lang, setLang] = useState<Lang>('en')
  const meta = ENGINE_META[engine]

  return (
    <Modal open={open} onClose={onClose} className="max-w-md p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <span className="text-3xl">{meta.icon}</span>
          <div>
            <h3 className="font-display text-lg font-bold text-cream">
              How to Play
            </h3>
            <p className="text-xs text-cream/60">{meta.name}</p>
          </div>
        </div>

        {/* Language Toggle */}
        <div className="flex gap-1 rounded-full border border-wood-border/50 bg-black/20 p-1 self-start">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-bold transition-all',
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
              'rounded-full px-4 py-1.5 text-sm font-bold transition-all',
              lang === 'bn'
                ? 'bg-gradient-to-b from-neon-cyan to-primary text-cream shadow'
                : 'text-cream/60 hover:text-cream',
            )}
          >
            বাং
          </button>
        </div>

        {/* Instructions */}
        <p className="text-sm leading-relaxed text-cream/90">
          {meta.howToPlay[lang]}
        </p>
      </div>
    </Modal>
  )
}
