import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassPanel } from './ui-game'

/**
 * Professional "AI is generating your game" loader.
 * Shows animated staged steps, a shimmering question skeleton, and a
 * themed orbital spinner so the wait feels intentional and alive.
 */

const STAGES = [
  { label: 'Reading your profile', icon: '🧭' },
  { label: 'Picking the right game', icon: '🎲' },
  { label: 'Crafting 5 questions', icon: '✨' },
  { label: 'Tuning difficulty', icon: '🎯' },
  { label: 'Almost ready', icon: '🚀' },
]

const TIPS = [
  'Tip: Wrong answers still grow your skills — try your best!',
  'Tip: Self-rate after each round to sharpen personalization.',
  'Tip: Mix engines in Quick Play to discover new favorites.',
  'Tip: Streaks build XP multipliers — keep going!',
]

export function GeneratingLoader() {
  // Cycle through the staged labels on an interval so the user sees motion.
  const [stage, setStage] = useState(0)
  const [tipIdx, setTipIdx] = useState(0)

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setStage((s) => (s + 1) % STAGES.length)
    }, 1600)
    const tipTimer = setInterval(() => {
      setTipIdx((t) => (t + 1) % TIPS.length)
    }, 4200)
    return () => {
      clearInterval(stageTimer)
      clearInterval(tipTimer)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-8 py-10 sm:py-16 cursor-wait select-none">
      {/* Orbital spinner */}
      <div className="relative h-28 w-28">
        {/* Outer ring — sky blue */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent"
          style={{ borderTopColor: 'rgb(var(--neon-cyan))', borderRightColor: 'rgb(var(--neon-cyan))' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />
        {/* Middle ring — grass green, reverse */}
        <motion.div
          className="absolute inset-3 rounded-full border-2 border-transparent"
          style={{ borderBottomColor: 'rgb(var(--neon-violet))', borderLeftColor: 'rgb(var(--neon-violet))' }}
          animate={{ rotate: -360 }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
        />
        {/* Inner pulse — coin gold */}
        <motion.div
          className="absolute inset-8 rounded-full bg-gold/20 border-2 border-gold/60 flex items-center justify-center"
          animate={{ scale: [1, 1.18, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.span
            className="text-xl"
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            🐵
          </motion.span>
        </motion.div>
        {/* Orbiting dot */}
        <motion.div
          className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_8px_2px_rgb(var(--glow-gold)/0.7)]"
          style={{ transformOrigin: '0 56px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* Glass panel with staged progress */}
      <GlassPanel glow="primary" className="w-full max-w-md p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
            className="flex items-center gap-3"
          >
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-wood-light/20 text-xl">
              {STAGES[stage].icon}
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-cream">
                {STAGES[stage].label}…
              </p>
              <p className="text-xs text-cream/65">Crafting your personalized game</p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Step pips */}
        <div className="mt-5 flex items-center gap-1.5">
          {STAGES.map((s, i) => (
            <div
              key={s.label}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-wood-border/40"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-violet"
                initial={{ width: '0%' }}
                animate={{ width: i < stage ? '100%' : i === stage ? '60%' : '0%' }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          ))}
        </div>

        {/* 5-question box grid — each box lights up as it's built */}
        <div className="mt-6 grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => {
            const active = i === stage
            const done = i < stage
            return (
              <motion.div
                key={i}
                className="relative aspect-square overflow-hidden rounded-lg border-2"
                animate={{
                  borderColor: done
                    ? 'rgb(var(--neon-cyan) / 0.9)'
                    : active
                      ? 'rgb(var(--gold) / 0.9)'
                      : 'rgb(var(--wood-border) / 0.5)',
                  backgroundColor: done
                    ? 'rgb(var(--neon-cyan) / 0.22)'
                    : active
                      ? 'rgb(var(--gold) / 0.15)'
                      : 'rgb(var(--wood) / 0.18)',
                  scale: active ? 1.06 : 1,
                }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              >
                {/* Shimmer sweep for the active box */}
                {active && (
                  <motion.div
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cream/40 to-transparent"
                    animate={{ translateX: ['-100%', '100%'] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <div className="flex h-full items-center justify-center">
                  {done ? (
                    <motion.span
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      className="text-lg"
                    >
                      ✓
                    </motion.span>
                  ) : active ? (
                    <motion.span
                      className="text-lg"
                      animate={{ scale: [1, 1.25, 1], rotate: [0, 6, -6, 0] }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      ?
                    </motion.span>
                  ) : (
                    <span className="text-xs font-medium text-cream/35">Q{i + 1}</span>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </GlassPanel>

      {/* Rotating tip */}
      <AnimatePresence mode="wait">
        <motion.p
          key={tipIdx}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md text-center text-xs italic text-cream/60"
        >
          {TIPS[tipIdx]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export default GeneratingLoader