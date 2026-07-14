import type { Engine, PreferencesOverride } from '@eduplay/schemas'
import { postJson } from './client'

/** Response from POST /api/play/start — one freshly generated play instance. */
export interface StartPlayResponse {
  playId: string
  engine: Engine
  /** Validated client-side with parseContent() before rendering. */
  contentJson: unknown
}

/**
 * Start a play for a subtopic. The server selects an engine from the user's
 * preferences (optionally overridden for this play), generates personalized
 * content, and persists a session. This is a MUTATION (not SWR) — content is
 * regenerated every play and must never be deduped or cached.
 */
export function startPlay(
  subtopicId: string,
  override?: PreferencesOverride,
): Promise<StartPlayResponse> {
  return postJson<StartPlayResponse>('/api/play/start', {
    subtopicId,
    override,
  })
}
