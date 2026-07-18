import { postJson } from './client'

export interface Badge {
  name: string
  criteria: string
}

/** Per-question result from scoring. */
export interface QuestionResult {
  correct: boolean
  score: number
  engine: string
  userAnswer?: string
  correctAnswer?: string
}

/** Server's response after scoring a submission (server computes the score). */
export interface ScoreResponse {
  score: number
  correct: boolean
  /** Per-question breakdown (only on last question). */
  perQuestion?: QuestionResult[]
  learnCard: string | null
  newBadges: Badge[]
}

/**
 * Submit a raw game result for a question within a play session.
 * The `result` is the engine's raw output — NEVER a score; the server re-derives
 * correctness against the session's generated content.
 */
export function submitScore(
  playId: string,
  questionIndex: number,
  result: unknown,
): Promise<ScoreResponse> {
  return postJson<ScoreResponse>('/api/score', { playId, questionIndex, result })
}
