import useSWR from 'swr'
import type { Engine } from '@eduplay/schemas'
import { fetcher } from './client'

/** Shape returned by GET /api/content/:subtopicId. contentJson is validated
 * client-side with parseContent() before being handed to an engine. */
export interface GameResponse {
  game: { engine: Engine; contentJson: unknown }
}

/** Fetch the game for a subtopic. Passing no id keeps SWR idle (null key). */
export function useGame(subtopicId?: string) {
  return useSWR<GameResponse>(
    subtopicId ? `/api/content/${subtopicId}` : null,
    fetcher,
  )
}
