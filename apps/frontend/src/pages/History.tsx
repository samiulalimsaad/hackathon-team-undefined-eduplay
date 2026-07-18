import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAttemptHistory } from '../api/useAttemptHistory'
import { BackLink } from '../components/BackLink'
import { GlassPanel } from '../components/ui-game'
import { QuestionBreakdownList } from '../components/games/shared'
import { staggerContainer, staggerItem } from '../lib/motion/variants'

/** Past attempts: date, subtopic/topic, score — newest first. Click a row to review answers. */
export function History() {
  const { data, error, isLoading } = useAttemptHistory()
  const [openId, setOpenId] = useState<string | null>(null)

  if (isLoading) {
    return <p className="animate-pulse text-sm text-muted">Loading history…</p>
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load history.
      </p>
    )
  }

  const attempts = data?.attempts ?? []

  return (
    <div className="space-y-6 pt-4 pb-16">
      <BackLink to="/profile" label="Back to Profile" />
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          History
        </h1>
        <p className="text-sm text-muted">Your past attempts, newest first.</p>
      </div>

      {attempts.length === 0 ? (
        <p className="text-sm text-muted">
          No attempts yet — play a game to see your history here.
        </p>
      ) : (
        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-2"
        >
          {attempts.map((attempt) => {
            const isOpen = openId === attempt.id
            return (
              <motion.li key={attempt.id} variants={staggerItem}>
                <GlassPanel className="px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : attempt.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="flex flex-col text-cream">
                      <span className="font-medium">{attempt.subtopicName}</span>
                      <span className="text-xs text-cream/70">
                        {attempt.topicName} · {new Date(attempt.createdAt).toLocaleDateString()}
                      </span>
                    </span>
                    <span className="flex items-center gap-4">
                      <span className="text-xs text-cream/70">
                        {attempt.engines.join(', ')}
                      </span>
                      <span className="font-display tabular-nums text-neon-cyan">
                        {attempt.aggregateScore}%
                      </span>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="mt-3 border-t border-wood-border/40 pt-3">
                      <QuestionBreakdownList perQuestion={attempt.questionResults ?? []} />
                    </div>
                  )}
                </GlassPanel>
              </motion.li>
            )
          })}
        </motion.ul>
      )}
    </div>
  )
}

export default History
