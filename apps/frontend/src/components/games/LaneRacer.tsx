import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type {
  LaneRacer as LaneRacerContent,
  LaneRacerResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { GameButton } from '../ui-game'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Lane Racer — at each junction, read the question and pick the correct
 * lane to keep the car on track. The component walks the player through one
 * segment at a time with a short visual feedback animation, then advances.
 * The server compares the submitted `choices` map to the frozen
 * `correctLaneId` of each segment; this component does NOT compute a score.
 */
export function LaneRacer({
  content,
  onComplete,
}: GameProps<LaneRacerContent>) {
  const [choices, setChoices] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none')
  const { play } = useSoundEffects()

  const currentIndex = Object.keys(choices).length
  const current = content.segments[currentIndex]
  const allAnswered = currentIndex >= content.segments.length

  const correctCount = Object.entries(choices).filter(([sid, lid]) => {
    const seg = content.segments.find((s) => s.id === sid)
    return seg && seg.correctLaneId === lid
  }).length

  const handlePick = (laneId: string) => {
    if (!current || picked) return
    setPicked(laneId)
    const correct = laneId === current.correctLaneId
    setFeedback(correct ? 'correct' : 'wrong')
    if (correct) play('match-success')
    else play('mismatch')
    setTimeout(() => {
      setChoices((prev) => ({ ...prev, [current.id]: laneId }))
      setPicked(null)
      setFeedback('none')
    }, 550)
  }

  const handleSubmit = () => {
    const result: LaneRacerResult = { choices }
    onComplete(result)
  }

  const handleReset = () => {
    setChoices({})
    setPicked(null)
    setFeedback('none')
  }

  return (
    <GameShell
      title={content.prompt ?? 'Pick the right lane at every junction'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allAnswered}
      engine="lane-racer"
    >
      <GameHeader
        progress={content.segments.length ? currentIndex / content.segments.length : 0}
        stats={[
          { label: 'junction', value: `${Math.min(currentIndex + 1, content.segments.length)}/${content.segments.length}` },
          { label: 'correct', value: `${correctCount}/${currentIndex}` },
        ]}
      />

      <div className="space-y-4">
        <div className="rounded-lg border border-wood-border/30 bg-black/10 p-3">
          <div className="flex flex-wrap gap-1.5">
            {content.segments.map((seg, i) => {
              const filled = i < currentIndex
              const active = i === currentIndex
              return (
                <span
                  key={seg.id}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    active
                      ? 'bg-neon-cyan/70 animate-pulse'
                      : filled
                        ? 'bg-gold/70'
                        : 'bg-black/30'
                  }`}
                />
              )
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!allAnswered && current ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-3"
            >
              <p className="rounded-md border border-gold/30 bg-black/20 px-3 py-2 text-sm text-cream">
                {current.question}
              </p>
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${current.lanes.length}, minmax(0, 1fr))` }}>
                {current.lanes.map((lane) => {
                  const isPicked = picked === lane.id
                  const showCorrect = feedback === 'correct' && isPicked
                  const showWrong = feedback === 'wrong' && isPicked
                  return (
                    <motion.button
                      key={lane.id}
                      type="button"
                      onClick={() => handlePick(lane.id)}
                      disabled={!!picked}
                      whileTap={{ scale: 0.97 }}
                      animate={
                        showCorrect
                          ? { y: [0, -6, 0], boxShadow: '0 0 24px rgba(34,211,238,0.6)' }
                          : showWrong
                            ? { x: [0, -6, 6, -4, 0] }
                            : {}
                      }
                      className={`flex flex-col items-center gap-1 rounded-lg border-2 px-3 py-4 text-sm font-medium transition-colors ${
                        showCorrect
                          ? 'border-neon-cyan/70 bg-neon-cyan/15 text-neon-cyan'
                          : showWrong
                            ? 'border-red-500/70 bg-red-500/15 text-red-300'
                            : 'border-wood-border/50 bg-black/20 text-cream hover:border-neon-cyan/60 disabled:opacity-60'
                      }`}
                    >
                      <span className="text-2xl">🛣️</span>
                      <span>{lane.label}</span>
                    </motion.button>
                  )
                })}
              </div>
              {feedback !== 'none' && (
                <p
                  className={`text-center text-xs ${
                    feedback === 'correct' ? 'text-neon-cyan' : 'text-red-300'
                  }`}
                >
                  {feedback === 'correct' ? '✓ Right lane — keep racing!' : '✗ Wrong lane — reset and try again'}
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-lg border border-gold/40 bg-gold/5 p-4 text-center"
            >
              <p className="text-2xl">🏁</p>
              <p className="mt-1 text-sm text-cream">
                You cleared all {content.segments.length} junctions with {correctCount} correct lane picks.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {allAnswered && (
        <div className="mt-4 flex justify-end">
          <GameButton variant="primary" onClick={handleSubmit}>
            Submit race
          </GameButton>
        </div>
      )}
    </GameShell>
  )
}

export default LaneRacer
