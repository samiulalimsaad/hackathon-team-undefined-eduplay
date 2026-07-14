import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import { useGame } from '../api/useGame'
import {
  submitScore,
  submitQuiz,
  type QuizResultResponse,
} from '../api/useScore'
import { useGameStore } from '../store/gameStore'
import { EngineRenderer } from '../components/games/EngineRenderer'
import { LearnCard } from '../components/LearnCard'
import { Quiz } from '../components/Quiz'
import { Reward } from '../components/Reward'

/**
 * Orchestrates the play loop for one subtopic:
 * play -> learn -> quiz -> done, driven by the game store's phase machine.
 */
export function PlayFlow({ subtopicId }: { subtopicId: string }) {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()

  const { data, error, isLoading } = useGame(subtopicId)

  const phase = useGameStore((s) => s.phase)
  const scoreResponse = useGameStore((s) => s.scoreResponse)
  const setPhase = useGameStore((s) => s.setPhase)
  const setScoreResponse = useGameStore((s) => s.setScoreResponse)
  const startGame = useGameStore((s) => s.startGame)
  const reset = useGameStore((s) => s.reset)

  const [submitting, setSubmitting] = useState(false)
  const [quizResult, setQuizResult] = useState<QuizResultResponse | null>(null)

  const game = data?.game

  // Start the game once, keyed on subtopic + loaded engine.
  const startedKey = useRef<string | null>(null)
  useEffect(() => {
    if (!subtopicId || !game) return
    const key = `${subtopicId}:${game.engine}`
    if (startedKey.current === key) return
    startedKey.current = key
    startGame(subtopicId, game.engine)
    setQuizResult(null)
  }, [subtopicId, game, startGame])

  const handlePlayComplete = async (result: unknown) => {
    if (!subtopicId) return
    setSubmitting(true)
    try {
      const resp = await submitScore(subtopicId, result)
      setScoreResponse(resp)
      setPhase('learn')
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuizSubmit = async (answers: number[]) => {
    if (!subtopicId) return
    setSubmitting(true)
    try {
      const resp = await submitQuiz(subtopicId, answers)
      setQuizResult(resp)
      setPhase('done')
    } finally {
      setSubmitting(false)
    }
  }

  // Refresh leaderboard + profile when the flow completes.
  useEffect(() => {
    if (phase === 'done') {
      void mutate('/api/leaderboard')
      void mutate('/api/me')
    }
  }, [phase, mutate])

  const handleBackToTopics = () => {
    reset()
    navigate({ to: '/' })
  }

  if (isLoading) {
    return (
      <p className="animate-pulse text-sm text-muted">Loading game…</p>
    )
  }

  if (error || !game) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          Failed to load this game.
        </p>
        <button
          type="button"
          onClick={handleBackToTopics}
          className="rounded-xl border border-border px-4 py-2 text-sm text-muted hover:bg-surface"
        >
          Back to topics
        </button>
      </div>
    )
  }

  // Deep-linked into a post-play phase without a score response: restart at play.
  if (phase !== 'play' && !scoreResponse) {
    if (submitting) {
      return (
        <p className="animate-pulse text-sm text-muted">Scoring…</p>
      )
    }
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Let's start this one from the top.
        </p>
        <button
          type="button"
          onClick={() => setPhase('play')}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Restart
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      {phase === 'play' && (
        <div className="space-y-4">
          <EngineRenderer
            engine={game.engine}
            contentJson={game.contentJson}
            onComplete={handlePlayComplete}
          />
          {submitting && (
            <p className="animate-pulse text-center text-sm text-muted">
              Scoring your run…
            </p>
          )}
        </div>
      )}

      {phase === 'learn' && scoreResponse && (
        <div className="space-y-6">
          <LearnCard markdown={scoreResponse.learnCard} />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPhase('quiz')}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Continue to quiz
            </button>
          </div>
        </div>
      )}

      {phase === 'quiz' && scoreResponse && (
        <div className="space-y-4">
          <Quiz quiz={scoreResponse.quiz} onSubmit={handleQuizSubmit} />
          {submitting && (
            <p className="animate-pulse text-center text-sm text-muted">
              Grading…
            </p>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="space-y-6">
          <Reward scoreResponse={scoreResponse} quizResult={quizResult} />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleBackToTopics}
              className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface"
            >
              Back to topics
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlayFlow
