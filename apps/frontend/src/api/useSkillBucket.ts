import useSWR from 'swr'
import { useCallback } from 'react'
import { fetcher, postJson } from './client'
import type { SkillBucketResponse, UserSkillResponse } from '@eduplay/schemas'

export type { SkillBucketResponse, UserSkillResponse }

export function useSkillBucket() {
  const { data, isLoading, error, mutate } = useSWR<SkillBucketResponse>(
    '/api/skills',
    fetcher,
  )

  const toggleFavorite = useCallback(
    async (topicId: string) => {
      const result = await postJson<{ favorited: boolean }>(
        `/api/skills/${topicId}/favorite`,
        {},
        'PUT',
      )

      mutate((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          skills: prev.skills.map((s) =>
            s.topicId === topicId ? { ...s, favorited: result.favorited } : s,
          ),
        }
      }, { revalidate: false })

      return result
    },
    [mutate],
  )

  return { data, isLoading, error, toggleFavorite }
}
