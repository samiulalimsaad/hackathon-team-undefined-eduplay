import { createFileRoute } from '@tanstack/react-router'
import { PlayFlow } from '../../pages/PlayFlow'

interface PlaySearch {
  category?: string
  engine?: string
}

export const Route = createFileRoute('/_authed/play/$subtopicId')({
  component: PlayRoute,
  validateSearch: (search: Record<string, unknown>): PlaySearch => ({
    category: typeof search.category === 'string' ? search.category : undefined,
    engine: typeof search.engine === 'string' ? search.engine : undefined,
  }),
})

function PlayRoute() {
  const { subtopicId } = Route.useParams()
  const { category, engine } = Route.useSearch()
  return <PlayFlow subtopicId={subtopicId} initialCategory={category} initialEngine={engine} />
}
