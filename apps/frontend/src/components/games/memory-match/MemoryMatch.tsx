import { useCallback, useEffect, useMemo, useState } from 'react'
import type { MemoryMatch as MemoryMatchContent, MemoryMatchResult } from '@eduplay/schemas'
import { GameShell, type GameProps } from '../GameShell'
import { useGameEngine } from './hooks/useGameEngine'
import { useTimer } from './hooks/useTimer'
import { useScoreCalculator } from './hooks/useScoreCalculator'
import { MemoryBoard } from './MemoryBoard'
import { GameHeader, ComboIndicator, ResultsScreen } from '../shared'
import './styles.css'

/**
 * Memory Match — flip cards two at a time to find concept pairs.
 * Fully JSON-driven: board size, card types, timing, scoring, and theme
 * are all configurable via the content payload.
 */

export function MemoryMatch({
  content,
  onComplete,
}: GameProps<MemoryMatchContent>) {
  const {
    state,
    flipCard,
    resetGame,
    progress,
    totalPairs,
    allMatched,
  } = useGameEngine(content)

  const timer = useTimer()

  const { calculate } = useScoreCalculator({
    scoring: content.scoring,
    totalPairs,
  })

  const [showVictory, setShowVictory] = useState(false)
  const [finalElapsedMs, setFinalElapsedMs] = useState(0)

  // Start timer when game begins
  useEffect(() => {
    if (state.status === 'playing' && state.moves === 0) {
      timer.start()
    }
  }, [state.status, state.moves, timer])

  // Pause timer on win
  useEffect(() => {
    if (allMatched && state.status === 'won') {
      timer.stop()
      setFinalElapsedMs(timer.elapsedMs)
      // Delay victory modal for the last match animation
      const t = setTimeout(() => setShowVictory(true), 600)
      return () => clearTimeout(t)
    }
  }, [allMatched, state.status, timer])

  const score = useMemo(
    () =>
      calculate({
        matchedCount: state.matchedPairIds.size,
        moves: state.moves,
        timeMs: finalElapsedMs || timer.elapsedMs,
        maxCombo: state.maxCombo,
      }),
    [
      calculate,
      state.matchedPairIds.size,
      state.moves,
      finalElapsedMs,
      timer.elapsedMs,
      state.maxCombo,
    ],
  )

  const handleSubmit = useCallback(() => {
    const result: MemoryMatchResult = {
      matchedPairIds: [...state.matchedPairIds],
      moves: state.moves,
      timeMs: finalElapsedMs || timer.elapsedMs,
      comboMax: state.maxCombo,
    }
    onComplete(result)
  }, [
    state.matchedPairIds,
    state.moves,
    finalElapsedMs,
    timer.elapsedMs,
    state.maxCombo,
    onComplete,
  ])

  const handlePlayAgain = useCallback(() => {
    setShowVictory(false)
    setFinalElapsedMs(0)
    timer.reset()
    resetGame()
  }, [timer, resetGame])

  return (
<GameShell
  title={content.prompt ?? 'Flip the cards and match each pair'}
  onSubmit={handleSubmit}
  canSubmit={allMatched}
  engine="memory-match"
>
      <div className="relative">
        <ComboIndicator
          combo={state.currentCombo}
          visible={state.flippedIds.length === 0 && state.moves > 0}
        />

        <GameHeader
          elapsedFormatted={timer.formatted}
          progress={progress}
          stats={[{ label: state.moves === 1 ? 'move' : 'moves', value: state.moves }]}
        />

        <MemoryBoard
          cards={state.cards}
          flippedIds={state.flippedIds}
          matchedPairIds={state.matchedPairIds}
          locked={state.locked}
          theme={content.theme}
          columns={content.board?.columns}
          onFlip={flipCard}
        />
      </div>

      <ResultsScreen
        open={showVictory}
        mode="engine-victory"
        moves={state.moves}
        totalPairs={totalPairs}
        elapsedFormatted={timer.formatted}
        maxCombo={state.maxCombo}
        score={score}
        onPlayAgain={handlePlayAgain}
        onSubmit={handleSubmit}
      />
    </GameShell>
  )
}

export default MemoryMatch
