import { postJson } from './client'

/** Server's response after scoring a submission (server computes the score). */
export interface ScoreResponse {
  score: number
  xp: number
}

/**
 * Submit a raw game result for a subtopic. The `result` is the engine's raw
 * output (e.g. LayoutMatchResult) — NEVER a score; the server re-derives it.
 */
export function submitScore(
  subtopicId: string,
  result: unknown,
): Promise<ScoreResponse> {
  return postJson<ScoreResponse>('/api/score', { subtopicId, result })
}

export interface QuizResultResponse {
  correct: number
  total: number
  xp: number
}

/** Submit quiz answers for a subtopic. Server grades them. */
export function submitQuiz(
  subtopicId: string,
  answers: unknown,
): Promise<QuizResultResponse> {
  return postJson<QuizResultResponse>('/api/quiz-result', {
    subtopicId,
    answers,
  })
}
