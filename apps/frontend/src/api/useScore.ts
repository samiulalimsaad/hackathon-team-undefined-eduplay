import { postJson } from './client'

export interface Badge {
  name: string
  criteria: string
}

export interface QuizQuestion {
  _id: string
  question: string
  options: string[]
}

/** Server's response after scoring a submission (server computes the score). */
export interface ScoreResponse {
  score: number
  correct: boolean
  learnCard: string | null
  quiz: QuizQuestion[]
  newBadges: Badge[]
}

/**
 * Submit a raw game result for a play session. The `result` is the engine's raw
 * output (e.g. LayoutMatchResult) — NEVER a score; the server re-derives it
 * against the session's generated content, identified by `playId`.
 */
export function submitScore(
  playId: string,
  result: unknown,
): Promise<ScoreResponse> {
  return postJson<ScoreResponse>('/api/score', { playId, result })
}

export interface QuizResultResponse {
  correctCount: number
  total: number
  xpAwarded: number
  newBadges: Badge[]
}

/** Submit quiz answers for a subtopic. Server grades them. */
export function submitQuiz(
  subtopicId: string,
  answers: number[],
): Promise<QuizResultResponse> {
  return postJson<QuizResultResponse>('/api/quiz-result', {
    subtopicId,
    answers,
  })
}
