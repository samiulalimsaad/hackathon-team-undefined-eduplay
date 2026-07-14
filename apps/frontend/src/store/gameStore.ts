import { create } from 'zustand'
import type { Engine } from '@eduplay/schemas'
import type { ScoreResponse } from '../api/useScore'

/**
 * Phases of the play loop. Content is generated per-play on the server, so the
 * loop opens with an optional preference override (prestart) and a generating
 * step before the game renders:
 *   prestart -> generating -> play -> learn -> quiz -> done   (error on failure)
 */
export type GamePhase =
  | 'prestart'
  | 'generating'
  | 'error'
  | 'play'
  | 'learn'
  | 'quiz'
  | 'done'

interface GameState {
  subtopicId: string | null
  /** The persisted GameSession id for this play — sent back with the score. */
  playId: string | null
  engine: Engine | null
  /** Server-generated content for this play (validated before render). */
  contentJson: unknown
  phase: GamePhase
  /** Message shown in the error phase. */
  error: string | null
  /** Raw engine result (e.g. LayoutMatchResult) — never a score. */
  result: unknown
  /** Server's /api/score response — holds learnCard/quiz/newBadges for later phases. */
  scoreResponse: ScoreResponse | null
  setPhase: (phase: GamePhase) => void
  setResult: (result: unknown) => void
  setScoreResponse: (scoreResponse: ScoreResponse | null) => void
  /** Begin a play: reset state and enter the prestart (override) step. */
  beginPlay: (subtopicId: string) => void
  /** Kick off generation (loading state). */
  startGenerating: () => void
  /** Generation succeeded — hand over content and enter the play phase. */
  setPlay: (play: { playId: string; engine: Engine; contentJson: unknown }) => void
  /** Generation failed — show error/retry. */
  setError: (message: string) => void
  reset: () => void
}

const initial = {
  subtopicId: null as string | null,
  playId: null as string | null,
  engine: null as Engine | null,
  contentJson: undefined as unknown,
  phase: 'prestart' as GamePhase,
  error: null as string | null,
  result: undefined as unknown,
  scoreResponse: null as ScoreResponse | null,
}

export const useGameStore = create<GameState>((set) => ({
  ...initial,
  setPhase: (phase) => set({ phase }),
  setResult: (result) => set({ result }),
  setScoreResponse: (scoreResponse) => set({ scoreResponse }),
  beginPlay: (subtopicId) =>
    set({ ...initial, subtopicId, phase: 'prestart' }),
  startGenerating: () => set({ phase: 'generating', error: null }),
  setPlay: ({ playId, engine, contentJson }) =>
    set({ playId, engine, contentJson, phase: 'play' }),
  setError: (message) => set({ phase: 'error', error: message }),
  reset: () => set({ ...initial }),
}))
