import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassPanel } from './GlassPanel'
import { ParticleBurst } from './ParticleBurst'
import { cn } from './cn'
import { hudScan } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface TopicTerminalProps {
  topicName: string
  subtopicName: string
  onTopicChange: (value: string) => void
  onSubtopicChange: (value: string) => void
  resolving: boolean
  resolved: boolean
  error: string | null
}

interface TerminalRowProps {
  id: string
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  resolving: boolean
  resolved: boolean
  error: string | null
}

function TerminalRow({
  id,
  label,
  placeholder,
  value,
  onChange,
  resolving,
  resolved,
  error,
}: TerminalRowProps) {
  const [focused, setFocused] = useState(false)
  const { play } = useSoundEffects()
  const reduced = useReducedMotion()

  const nodeState = error
    ? 'error'
    : resolved
      ? 'resolved'
      : resolving
        ? 'resolving'
        : focused
          ? 'focused'
          : 'idle'

  const nodeColor = {
    idle: 'bg-cream/30 shadow-none',
    focused: 'bg-neon-cyan shadow-glow',
    resolving: 'bg-neon-violet shadow-glow',
    resolved: 'bg-gold shadow-glow-gold',
    error: 'bg-red-500 shadow-[0_0_16px_0_rgb(239,68,68/0.6)]',
  }[nodeState]

  return (
    <div className="relative space-y-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <motion.span
          aria-hidden
          className={cn('h-2.5 w-2.5 shrink-0 rounded-full', nodeColor)}
          animate={
            reduced
              ? undefined
              : nodeState === 'idle'
                ? { opacity: [0.5, 0.9, 0.5] }
                : nodeState === 'resolving'
                  ? { opacity: [0.6, 1, 0.6], scale: [1, 1.25, 1] }
                  : { opacity: 1, scale: 1 }
          }
          transition={
            nodeState === 'idle'
              ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              : nodeState === 'resolving'
                ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
                : undefined
          }
        />
        <motion.input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            setFocused(true)
            play('terminal-focus')
          }}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoComplete="off"
          animate={error && !reduced ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full bg-transparent py-1 font-display text-sm tracking-wide text-cream placeholder:text-cream/60 focus:outline-none"
        />
      </div>
      <div className="relative h-px w-full overflow-hidden rounded-full bg-wood-border/40">
        <motion.div
          className={cn(
            'h-full origin-left',
            error ? 'bg-red-500' : focused || resolving ? 'bg-neon-cyan' : 'bg-transparent',
          )}
          variants={hudScan}
          initial="hidden"
          animate={focused || resolving || error ? 'visible' : 'hidden'}
        />
      </div>
      <div className="pointer-events-none absolute -right-2 top-0">
        <ParticleBurst active={resolved} count={10} />
      </div>
    </div>
  )
}

/** Freeform topic/subtopic entry styled as a HUD data terminal — inputs stay real, chrome is the game part. */
export function TopicTerminal({
  topicName,
  subtopicName,
  onTopicChange,
  onSubtopicChange,
  resolving,
  resolved,
  error,
}: TopicTerminalProps) {
  return (
    <GlassPanel glow={error ? 'none' : 'primary'} className="space-y-4 p-6">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cream/70">
        <span className="h-1.5 w-1.5 rounded-full bg-neon-cyan" />
        Mission Data Terminal
      </div>

      <TerminalRow
        id="topicName"
        label="Topic"
        placeholder="> topic_id: e.g. CSS, JavaScript basics"
        value={topicName}
        onChange={onTopicChange}
        resolving={resolving}
        resolved={resolved}
        error={null}
      />
      <TerminalRow
        id="subtopicName"
        label="Subtopic"
        placeholder="> subtopic_id: e.g. Flexbox centering"
        value={subtopicName}
        onChange={onSubtopicChange}
        resolving={resolving}
        resolved={resolved}
        error={error}
      />

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs font-medium text-red-400"
          >
            ⚠ Signal lost — {error}
          </motion.p>
        )}
      </AnimatePresence>
    </GlassPanel>
  )
}
