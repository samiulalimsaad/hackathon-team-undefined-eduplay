import { postJson } from './client'

/** Response from POST /api/topics/resolve. */
export interface ResolveTopicResponse {
  topicId: string
  subtopicId: string
}

/**
 * Find-or-create a Topic + Subtopic by freeform typed name. Backs the home
 * page's custom topic/subtopic inputs — lets a user type any topic/subtopic
 * and get a playable id even if it doesn't exist in the DB yet.
 */
export function resolveTopic(
  topicName: string,
  subtopicName: string,
): Promise<ResolveTopicResponse> {
  return postJson<ResolveTopicResponse>('/api/topics/resolve', {
    topicName,
    subtopicName,
  })
}
