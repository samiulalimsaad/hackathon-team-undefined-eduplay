import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSWRConfig } from 'swr'
import { ENGINE_META } from '@eduplay/schemas'
import { startPlay } from '../api/usePlay'
import { useGameShells, getCategoriesFromShells } from '../api/useGameShells'
import { submitScore } from '../api/useScore'
import { useGameStore } from '../store/gameStore'
import { EngineRenderer } from '../components/games/EngineRenderer'
import { LearnCard } from '../components/LearnCard'
import { GameButton, GlassPanel } from '../components/ui-game'
import { ResultsScreen } from '../components/games/shared'

/**
 * Orchestrates the personalized play loop for one subtopic:
 * selecting -> generating -> play -> learn -> done (error on failure),
 * driven by the game store's phase machine. Each play session contains
 * 5 questions cycled through client-side.
 */
export function PlayFlow({
  subtopicId,
  initialCategory,
  initialEngine,
}: {
  subtopicId: string
  initialCategory?: string
  initialEngine?: string
}) {
  const navigate = useNavigate()
  const { mutate } = useSWRConfig()
  const { data: shellsData } = useGameShells()

  const phase = useGameStore((s) => s.phase)
  const engine = useGameStore((s) => s.engine)
  const contentJson = useGameStore((s) => s.contentJson)
  const playId = useGameStore((s) => s.playId)
  const errorMsg = useGameStore((s) => s.error)
  const scoreResponse = useGameStore((s) => s.scoreResponse)
  const questions = useGameStore((s) => s.questions)
  const currentQuestionIndex = useGameStore((s) => s.currentQuestionIndex)
  const setPhase = useGameStore((s) => s.setPhase)
  const setScoreResponse = useGameStore((s) => s.setScoreResponse)
  const beginPlay = useGameStore((s) => s.beginPlay)
  const startGenerating = useGameStore((s) => s.startGenerating)
  const setPlay = useGameStore((s) => s.setPlay)
  const setError = useGameStore((s) => s.setError)
  const nextQuestion = useGameStore((s) => s.nextQuestion)
  const addQuestionResult = useGameStore((s) => s.addQuestionResult)
  const reset = useGameStore((s) => s.reset)

  const [submitting, setSubmitting] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('any')

  const begunFor = useRef<string | null>(null)

  // Generate content; ignore stale responses if the subtopic changed mid-flight.
  const generate = useCallback(
    async (category?: string, engine?: string) => {
      const forSubtopic = subtopicId
      startGenerating()
      try {
        const resp = await startPlay(
          forSubtopic,
          category === 'any' ? undefined : category,
          engine === 'any' ? undefined : engine,
        )
        if (begunFor.current !== forSubtopic) return
        setPlay(resp)
      } catch (err) {
        if (begunFor.current !== forSubtopic) return
        setError(err instanceof Error ? err.message : 'Failed to generate game.')
      }
    },
    [subtopicId, startGenerating, setPlay, setError],
  )

  // Enter the selecting step once per subtopic.
  useEffect(() => {
    if (!subtopicId || begunFor.current === subtopicId) return
    begunFor.current = subtopicId

    // If initial values provided, skip selecting and auto-generate
    if (initialCategory || initialEngine) {
      void generate(initialCategory, initialEngine)
    } else {
      beginPlay(subtopicId)
    }
  }, [subtopicId, beginPlay, generate, initialCategory, initialEngine])

  const handlePlayComplete = async (result: unknown) => {
    if (!playId) return
    setSubmitting(true)
    try {
      const resp = await submitScore(playId, currentQuestionIndex, result)
      addQuestionResult({ correct: resp.correct, score: resp.score, engine: engine ?? '' })

      // If this is the last question, the response includes aggregate data
      if (currentQuestionIndex === questions.length - 1) {
        setScoreResponse(resp)
        setPhase('done')
      } else {
        // Move to next question
        nextQuestion()
      }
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

  const categories = shellsData?.gameShells
    ? getCategoriesFromShells(shellsData.gameShells)
    : []

  const totalQuestions = questions.length
  const progressText = totalQuestions > 1
    ? `Question ${currentQuestionIndex + 1} of ${totalQuestions}`
    : undefined

  return (
    <div className="mx-auto max-w-3xl">
      {phase === 'selecting' && (
        <GlassPanel className="space-y-6 p-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-cream">
              Choose your game style
            </h2>
            <p className="text-sm text-cream/85">
              Pick a category or let AI choose the best game for you.
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-cream">
              Game category
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('any')}
                aria-pressed={selectedCategory === 'any'}
                className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
                  selectedCategory === 'any'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-wood-border/50 text-cream/80 hover:bg-black/10'
                }`}
              >
                Any (AI decides)
              </button>
              {categories.map((c) => {
                const active = selectedCategory === c
                return (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setSelectedCategory(c)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-wood-border/50 text-cream/80 hover:bg-black/10'
                    }`}
                  >
                    {c}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="flex justify-end">
            <GameButton
              variant="primary"
              onClick={() => void generate(selectedCategory)}
            >
              Start game
            </GameButton>
          </div>
        </GlassPanel>
      )}

      {phase === 'generating' && (
        <div className="flex flex-col items-center gap-4 py-16 text-center cursor-wait">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-neon-violet border-r-neon-cyan" />
          </div>
          <span className="font-display text-sm font-semibold text-foreground">
            Crafting your game…
          </span>
          <p className="text-xs text-muted">
            AI is picking games and personalizing content for 5 questions — this takes a few seconds.
          </p>
        </div>
      )}

      {phase === 'error' && (
        <div className="space-y-4">
          <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {errorMsg ?? 'Failed to generate this game.'}
          </p>
          <div className="flex gap-3">
            <GameButton variant="primary" onClick={() => void generate(initialCategory, initialEngine)}>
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
          {progressText && (
            <div className="flex items-center justify-between text-sm text-cream/85">
              <div className="flex items-center gap-2">
                <span className="text-lg">{ENGINE_META[engine].icon}</span>
                <span className="font-medium">{ENGINE_META[engine].name}</span>
              </div>
              <span className="text-xs font-medium text-neon-cyan">
                {progressText}
              </span>
            </div>
          )}
          {!progressText && (
            <div className="flex items-center gap-2 text-sm text-cream/85">
              <span className="text-lg">{ENGINE_META[engine].icon}</span>
              <span className="font-medium">{ENGINE_META[engine].name}</span>
            </div>
          )}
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
          <div className="flex justify-end gap-3">
            <GameButton variant="secondary" onClick={() => {
              reset()
              begunFor.current = null
              if (initialCategory || initialEngine) {
                void generate(initialCategory, initialEngine)
              } else {
                beginPlay(subtopicId)
              }
            }}>
              Play again
            </GameButton>
            <GameButton variant="primary" onClick={handleBackToTopics}>
              Back to topics
            </GameButton>
          </div>
        </div>
      )}

      <ResultsScreen
        open={phase === 'done'}
        mode="flow-reward"
        scoreResponse={scoreResponse}
        onClose={() => setPhase('learn')}
      />
    </div>
  )
}

export default PlayFlow
