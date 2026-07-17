import type { Engine } from '@eduplay/schemas'
import { postJson } from './client'

/** One question within a multi-question play session. */
export interface PlayQuestion {
  index: number
  engine: Engine
  /** Validated client-side with parseContent() before rendering. */
  contentJson: unknown
}

/** Response from POST /api/play/start — a play session with multiple questions. */
export interface StartPlayResponse {
  playId: string
  engine: Engine
  questions: PlayQuestion[]
}

/**
 * Start a play for a subtopic. The server's AI selects engines and generates
 * personalized content for 5 questions, persists a session. This is a MUTATION
 * (not SWR) — content is regenerated every play and must never be deduped or cached.
 */
export function startPlay(
  subtopicId: string,
  preferredCategory?: string,
  preferredEngine?: string,
): Promise<StartPlayResponse> {
  return postJson<StartPlayResponse>('/api/play/start', {
    subtopicId,
    preferredCategory,
    preferredEngine,
  })
}
