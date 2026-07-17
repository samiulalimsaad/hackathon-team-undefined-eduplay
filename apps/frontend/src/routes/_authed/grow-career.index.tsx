import { createFileRoute } from '@tanstack/react-router'
import { GrowCareer } from '../../pages/GrowCareer'

interface GrowCareerSearch {
  pathId?: string
}

export const Route = createFileRoute('/_authed/grow-career/')({
  component: GrowCareerRoute,
  validateSearch: (search: Record<string, unknown>): GrowCareerSearch => ({
    pathId: typeof search.pathId === 'string' ? search.pathId : undefined,
  }),
})

function GrowCareerRoute() {
  const { pathId } = Route.useSearch()
  return <GrowCareer pathId={pathId ?? null} />
}
