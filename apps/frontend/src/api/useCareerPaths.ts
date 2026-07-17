import useSWR from 'swr'
import type { CareerPath, CareerPathCreate } from '@eduplay/schemas'
import { deleteJson, fetcher, postJson } from './client'

export interface CareerPathsResponse {
  careerPaths: CareerPath[]
}

/** Fetch all of the current user's saved career paths. */
export function useCareerPaths() {
  return useSWR<CareerPathsResponse>('/api/career-paths', fetcher)
}

/** Fetch a single career path by id. Pass `null` to skip fetching (no key). */
export function useCareerPath(id: string | null) {
  return useSWR<CareerPath>(id ? `/api/career-paths/${id}` : null, fetcher)
}

export function createCareerPath(payload: CareerPathCreate): Promise<CareerPath> {
  return postJson<CareerPath>('/api/career-paths', payload, 'POST')
}

export function updateCareerPath(id: string, payload: CareerPathCreate): Promise<CareerPath> {
  return postJson<CareerPath>(`/api/career-paths/${id}`, payload, 'PUT')
}

export function deleteCareerPath(id: string): Promise<void> {
  return deleteJson(`/api/career-paths/${id}`)
}
