import { useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type {
  BananaSplitRace as BananaSplitRaceContent,
  BananaSplitRaceResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { GameButton } from '../ui-game'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Banana Split Race — answer each question to push the runner down a jungle
 * race track. One question per turn; correct = +bananas, wrong = -bananas.
 * Reaches the finish line and you win. Server compares the submitted
 * `answers` map to the frozen `correctChoiceId` of each question; this
 * component does NOT compute a score.
 */
export function BananaSplitRace({
  content,
  onComplete,
}: GameProps<BananaSplitRaceContent>) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const { play } = useSoundEffects()
  const startedAtRef = useRef(Date.now())

  const currentIndex = Object.keys(answers).length
  const current = content.questions[currentIndex]
  const allAnswered = currentIndex >= content.questions.length

  // Re-compute banana tally from the answer map (the server re-derives this,
  // but we mirror it locally so the runner indicator updates after every
  // answer).
  const bananas = useMemo(() => {
    let b = 0
    for (const [qid, cid] of Object.entries(answers)) {
      const q = content.questions.find((q) => q.id === qid)
      if (!q) continue
      b += q.correctChoiceId === cid ? content.bananasPerCorrect : -content.bananasPerWrong
    }
    return b
  }, [answers, content.questions, content.bananasPerCorrect, content.bananasPerWrong])

  const progressPct = Math.min(100, Math.max(0, (bananas / content.finishLine) * 100))

  const handlePick = (choiceId: string) => {
    if (!current || picked) return
    setPicked(choiceId)
    play('button-click')
    setTimeout(() => {
      const correct = choiceId === current.correctChoiceId
      if (correct) play('match-success')
      else play('mismatch')
      setAnswers((prev) => ({ ...prev, [current.id]: choiceId }))
      setPicked(null)
    }, 350)
  }

  const handleSubmit = () => {
    const result: BananaSplitRaceResult = {
      answers,
      timeMs: Date.now() - startedAtRef.current,
    }
    onComplete(result)
  }

  const handleReset = () => {
    setAnswers({})
    setPicked(null)
    setShowResult(false)
    startedAtRef.current = Date.now()
  }

  return (
    <GameShell
      title={content.prompt ?? 'Race down the jungle track — answer each question'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allAnswered}
      engine="banana-split-race"
    >
      <GameHeader
        stats={[
          { label: 'bananas', value: bananas },
          { label: 'finish', value: content.finishLine },
          { label: 'q', value: `${currentIndex}/${content.questions.length}` },
        ]}
      />

      <div className="space-y-4">
        <div className="rounded-lg border border-wood-border/30 bg-black/10 p-3">
          <div className="mb-1 flex items-center justify-between text-xs font-medium text-cream/80">
            <span>🍌 Bananas: {bananas}</span>
            <span>Finish: {content.finishLine}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-black/40">
            <motion.div
              className="h-full bg-gradient-to-r from-gold to-neon-cyan"
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!allAnswered && current ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-3"
            >
              <p className="rounded-md border border-gold/30 bg-black/20 px-3 py-2 text-sm text-cream">
                {current.question}
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {current.choices.map((choice) => {
                  const isPicked = picked === choice.id
                  return (
                    <li key={choice.id}>
                      <button
                        type="button"
                        onClick={() => handlePick(choice.id)}
                        disabled={!!picked}
                        className={`w-full rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                          isPicked
                            ? 'border-gold/70 bg-gold/10 text-gold shadow-[0_0_12px_rgb(var(--gold)/0.35)]'
                            : 'border-wood-border/50 bg-black/20 text-cream hover:border-neon-cyan/60 hover:bg-black/10 disabled:opacity-60'
                        }`}
                      >
                        {choice.text}
                      </button>
                    </li>
                  )
                })}
              </ul>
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
                All questions answered. {bananas >= content.finishLine
                  ? `You crossed the finish line with ${bananas} bananas!`
                  : `You finished with ${bananas} bananas (needed ${content.finishLine}).`}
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

export default BananaSplitRace
