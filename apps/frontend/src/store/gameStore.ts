import { create } from 'zustand'
import type { Engine } from '@eduplay/schemas'
import type { ScoreResponse, QuestionResult } from '../api/useScore'
import type { PlayQuestion } from '../api/usePlay'

/**
 * Phases of the play loop. Content is generated per-play on the server, so the
 * loop opens with a category selection step before generation:
 *   selecting -> generating -> play -> learn -> done   (error on failure)
 */
export type GamePhase =
  | 'selecting'
  | 'generating'
  | 'error'
  | 'play'
  | 'learn'
  | 'done'

interface GameState {
  subtopicId: string | null
  /**
   * Subtopic a generate() call has been issued for (set on startGenerating,
   * cleared on reset). Lives here — not in a component ref — so it survives an
   * unintended remount of PlayFlow (e.g. an ancestor layout swap) and prevents
   * a second /api/play/start call from silently restarting the game with new
   * content.
   */
  startedFor: string | null
  /** The persisted GameSession id for this play — sent back with the score. */
  playId: string | null
  engine: Engine | null
  /** Server-generated content for the current question (validated before render). */
  contentJson: unknown
  phase: GamePhase
  /** Message shown in the error phase. */
  error: string | null
  /** Raw engine result (e.g. LayoutMatchResult) — never a score. */
  result: unknown
  /** Server's /api/score response — holds learnCard/newBadges for later phases. */
  scoreResponse: ScoreResponse | null
  /** All questions in this play session. */
  questions: PlayQuestion[]
  /** Index of the current question (0-based). */
  currentQuestionIndex: number
  /** Per-question results accumulated across the play session. */
  questionResults: QuestionResult[]
  setPhase: (phase: GamePhase) => void
  setResult: (result: unknown) => void
  setScoreResponse: (scoreResponse: ScoreResponse | null) => void
  /** Begin a play: reset state and enter the selecting (category picker) step. */
  beginPlay: (subtopicId: string) => void
  /** Kick off generation (loading state); marks subtopicId as started. */
  startGenerating: (subtopicId: string) => void
  /** Generation succeeded — hand over questions and enter the play phase. */
  setPlay: (play: { playId: string; engine: Engine; questions: PlayQuestion[] }) => void
  /** Generation failed — show error/retry. */
  setError: (message: string) => void
  /** Advance to the next question and set its content. */
  nextQuestion: () => void
  /** Store a per-question result. */
  addQuestionResult: (result: QuestionResult) => void
  reset: () => void
}

const initial = {
  subtopicId: null as string | null,
  startedFor: null as string | null,
  playId: null as string | null,
  engine: null as Engine | null,
  contentJson: undefined as unknown,
  phase: 'selecting' as GamePhase,
  error: null as string | null,
  result: undefined as unknown,
  scoreResponse: null as ScoreResponse | null,
  questions: [] as PlayQuestion[],
  currentQuestionIndex: 0,
  questionResults: [] as QuestionResult[],
}

export const useGameStore = create<GameState>((set, get) => ({
  ...initial,
  setPhase: (phase) => set({ phase }),
  setResult: (result) => set({ result }),
  setScoreResponse: (scoreResponse) => set({ scoreResponse }),
  beginPlay: (subtopicId) =>
    set({ ...initial, subtopicId, phase: 'selecting' }),
  startGenerating: (subtopicId) => set({ phase: 'generating', error: null, startedFor: subtopicId }),
  setPlay: ({ playId, engine, questions }) =>
    set({
      playId,
      engine: questions[0]?.engine ?? engine,
      contentJson: questions[0]?.contentJson,
      questions,
      currentQuestionIndex: 0,
      phase: 'play',
    }),
  setError: (message) => set({ phase: 'error', error: message }),
  nextQuestion: () => {
    const { questions, currentQuestionIndex } = get()
    const nextIndex = currentQuestionIndex + 1
    if (nextIndex < questions.length) {
      set({
        currentQuestionIndex: nextIndex,
        engine: questions[nextIndex].engine,
        contentJson: questions[nextIndex].contentJson,
        result: undefined,
      })
    }
  },
  addQuestionResult: (result) =>
    set((state) => ({
      questionResults: [...state.questionResults, result],
    })),
  reset: () => set({ ...initial }),
}))
