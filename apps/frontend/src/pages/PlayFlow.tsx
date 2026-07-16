import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import type { PreferencesOverride } from '@eduplay/schemas'
import { startPlay } from '../api/usePlay'
import { usePreferences } from '../api/usePreferences'
import {
  submitScore,
  submitQuiz,
  type QuizResultResponse,
} from '../api/useScore'
import { useGameStore } from '../store/gameStore'
import { EngineRenderer } from '../components/games/EngineRenderer'
import { PreferencesForm } from '../components/PreferencesForm'
import { LearnCard } from '../components/LearnCard'
import { Quiz } from '../components/Quiz'
import { ResultsScreen } from '../components/games/shared'
import { GameButton, GlassPanel } from '../components/ui-game'

/**
 * Orchestrates the personalized play loop for one subtopic:
 * prestart -> generating -> play -> learn -> quiz -> done (error on failure),
 * driven by the game store's phase machine. Content is generated per-play by
 * POST /api/play/start; there is no cache or seeded fallback.
 */
export function PlayFlow({ subtopicId }: { subtopicId: string }) {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()
  const { data: prefsData } = usePreferences()

  const phase = useGameStore((s) => s.phase)
  const engine = useGameStore((s) => s.engine)
  const contentJson = useGameStore((s) => s.contentJson)
  const playId = useGameStore((s) => s.playId)
  const errorMsg = useGameStore((s) => s.error)
  const scoreResponse = useGameStore((s) => s.scoreResponse)
  const setPhase = useGameStore((s) => s.setPhase)
  const setScoreResponse = useGameStore((s) => s.setScoreResponse)
  const beginPlay = useGameStore((s) => s.beginPlay)
  const startGenerating = useGameStore((s) => s.startGenerating)
  const setPlay = useGameStore((s) => s.setPlay)
  const setError = useGameStore((s) => s.setError)
  const reset = useGameStore((s) => s.reset)

  const [submitting, setSubmitting] = useState(false)
  const [quizResult, setQuizResult] = useState<QuizResultResponse | null>(null)

  // Enter the prestart step once per subtopic.
  const begunFor = useRef<string | null>(null)
  useEffect(() => {
    if (!subtopicId || begunFor.current === subtopicId) return
    begunFor.current = subtopicId
    beginPlay(subtopicId)
    setQuizResult(null)
  }, [subtopicId, beginPlay])

  // Generate content; ignore stale responses if the subtopic changed mid-flight.
  const generate = useCallback(
    async (override?: PreferencesOverride) => {
      const forSubtopic = subtopicId
      startGenerating()
      try {
        const resp = await startPlay(forSubtopic, override)
        if (begunFor.current !== forSubtopic) return // stale — user navigated away
        setPlay(resp)
      } catch (err) {
        if (begunFor.current !== forSubtopic) return
        setError(err instanceof Error ? err.message : 'Failed to generate game.')
      }
    },
    [subtopicId, startGenerating, setPlay, setError],
  )

  const handlePlayComplete = async (result: unknown) => {
    if (!playId) return
    setSubmitting(true)
    try {
      const resp = await submitScore(playId, result)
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
    begunFor.current = null
    navigate({ to: '/' })
  }

  return (
    <div className="mx-auto max-w-3xl">
      {phase === 'prestart' && (
        <GlassPanel className="space-y-6 p-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
              Tune this game
            </h2>
            <p className="text-sm text-muted">
              Tweak the vibe for this round, or start with your saved
              preferences.
            </p>
          </div>
          <PreferencesForm
            mode="override"
            initial={prefsData?.preferences ?? undefined}
            onSubmit={(prefs) => void generate(prefs)}
            onSecondary={() => void generate()}
            secondaryLabel="Use my defaults"
          />
        </GlassPanel>
      )}

      {phase === 'generating' && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-neon-violet border-r-neon-cyan" />
          </div>
          <span className="font-display text-sm font-semibold text-foreground">
            Crafting your game…
          </span>
          <p className="text-xs text-muted">
            Personalizing content — this takes a few seconds.
          </p>
        </div>
      )}

      {phase === 'error' && (
        <div className="space-y-4">
          <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {errorMsg ?? 'Failed to generate this game.'}
          </p>
          <div className="flex gap-3">
            <GameButton variant="primary" onClick={() => void generate()}>
              Retry
            </GameButton>
            <GameButton variant="secondary" onClick={handleBackToTopics}>
              Back to topics
            </GameButton>
          </div>
        </div>
      )}

      {phase === 'play' && engine && (
        <div className="space-y-4">
          <EngineRenderer
            engine={engine}
            contentJson={contentJson}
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
            <GameButton variant="primary" onClick={() => setPhase('quiz')}>
              Continue to quiz
            </GameButton>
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

      <ResultsScreen
        open={phase === 'done'}
        mode="flow-reward"
        scoreResponse={scoreResponse}
        quizResult={quizResult}
        onContinue={handleBackToTopics}
      />
    </div>
  )
}

export default PlayFlow
