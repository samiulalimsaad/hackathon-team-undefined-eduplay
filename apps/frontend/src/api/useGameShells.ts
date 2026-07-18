import useSWR from 'swr'
import { fetcher } from './client'

export interface GameShell {
  engineId: string
  name: string
  description: string
  icon: string
  categories: string[]
  active: boolean
}

interface GameShellsResponse {
  gameShells: GameShell[]
}

/** Fetch available game shells from the API. */
export function useGameShells() {
  return useSWR<GameShellsResponse>('/api/game-shells', fetcher)
}

/** Get all unique categories from game shells. */
export function getCategoriesFromShells(shells: GameShell[]): string[] {
  const cats = new Set<string>()
  for (const shell of shells) {
    for (const c of shell.categories) cats.add(c)
  }
  return [...cats].sort()
}
