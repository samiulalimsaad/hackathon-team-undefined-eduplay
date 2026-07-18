import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useSWRConfig } from 'swr'
import { ENGINE_META } from '@eduplay/schemas'
import type { SelfEvaluation } from '@eduplay/schemas'
import { startPlay } from '../api/usePlay'
import { submitScore } from '../api/useScore'
import { saveSelfEvaluation, useSelfEvaluation } from '../api/useSelfEvaluation'
import { useGameStore } from '../store/gameStore'
import { EngineRenderer } from '../components/games/EngineRenderer'
import { LearnCard } from '../components/LearnCard'
import { SelfEvaluationForm } from '../components/SelfEvaluationForm'
import { GameButton, GlassPanel } from '../components/ui-game'
import { ResultsScreen, QuestionBreakdownList } from '../components/games/shared'
import { useMusicManager } from '../lib/sound/musicContext'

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
  const musicManager = useMusicManager()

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
  const startGenerating = useGameStore((s) => s.startGenerating)
  const setPlay = useGameStore((s) => s.setPlay)
  const setError = useGameStore((s) => s.setError)
  const nextQuestion = useGameStore((s) => s.nextQuestion)
  const addQuestionResult = useGameStore((s) => s.addQuestionResult)
  const reset = useGameStore((s) => s.reset)

  const [submitting, setSubmitting] = useState(false)

  const { data: selfEvalData } = useSelfEvaluation()
  const [selfEvalSubmitting, setSelfEvalSubmitting] = useState(false)
  const [selfEvalSaved, setSelfEvalSaved] = useState(false)

  const handleSelfEvaluationSubmit = async (scores: SelfEvaluation) => {
    setSelfEvalSubmitting(true)
    setSelfEvalSaved(false)
    try {
      await saveSelfEvaluation(scores)
      await mutate('/api/self-evaluation')
      setSelfEvalSaved(true)
    } finally {
      setSelfEvalSubmitting(false)
    }
  }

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

  // Auto-generate once per subtopic — the AI always picks the game from the
  // learner's profile; initialCategory/initialEngine only carry an explicit
  // override from Quick Play.
  useEffect(() => {
    if (!subtopicId || begunFor.current === subtopicId) return
    begunFor.current = subtopicId
    void generate(initialCategory, initialEngine)
  }, [subtopicId, generate, initialCategory, initialEngine])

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
      void mutate('/api/skills')
    }
  }, [phase, mutate])

  // Duck background music for a game-start sting; the game-finish sting then
  // covers the results popup and learn card, and background music only
  // resumes once the learner leaves that screen (Play again / Back to topics).
  const prevPhase = useRef(phase)
  useEffect(() => {
    if (phase === 'play' && prevPhase.current !== 'play') {
      musicManager.playGameStart()
    }
    if (phase === 'done' && prevPhase.current !== 'done') {
      musicManager.playGameFinish()
    }
    if (phase !== 'learn' && prevPhase.current === 'learn') {
      musicManager.resumeBackground()
    }
    prevPhase.current = phase
  }, [phase, musicManager])

  // Resume background music if the learner navigates away while still on the
  // results popup / learn card (e.g. closing the tab, going back).
  useEffect(() => {
    return () => {
      if (prevPhase.current === 'done' || prevPhase.current === 'learn') {
        musicManager.resumeBackground()
      }
    }
  }, [musicManager])

  const handleBackToTopics = () => {
    reset()
    begunFor.current = null
    navigate({ to: '/' })
  }

  const totalQuestions = questions.length
  const progressText = totalQuestions > 1
    ? `Question ${currentQuestionIndex + 1} of ${totalQuestions}`
    : undefined

  return (
    <div className="mx-auto max-w-3xl pt-4 pb-16">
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

          {scoreResponse.perQuestion && scoreResponse.perQuestion.length > 0 && (
            <GlassPanel className="p-6 sm:p-8">
              <p className="mb-4 text-xs font-medium uppercase tracking-wide text-gold">
                Your answers
              </p>
              <QuestionBreakdownList perQuestion={scoreResponse.perQuestion} />
            </GlassPanel>
          )}

          <GlassPanel className="p-6 sm:p-8">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gold">
              How did that feel?
            </p>
            <p className="mb-4 text-xs text-cream/70">
              Rate yourself — this helps us personalize your next games.
            </p>
            {selfEvalSaved && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex items-center gap-2 rounded-lg border border-green-900/60 bg-green-950/30 px-4 py-2.5 text-sm text-green-300"
              >
                <span className="text-base">✅</span>
                Self-evaluation saved.
              </motion.p>
            )}
            <SelfEvaluationForm
              initial={selfEvalData?.selfEvaluation ?? undefined}
              submitting={selfEvalSubmitting}
              onSubmit={(scores) => void handleSelfEvaluationSubmit(scores)}
            />
          </GlassPanel>

          <div className="flex justify-end gap-3">
            <GameButton variant="secondary" onClick={() => {
              reset()
              begunFor.current = null
              void generate(initialCategory, initialEngine)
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
