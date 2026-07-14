import { createFileRoute } from '@tanstack/react-router'
import { PlayFlow } from '../../pages/PlayFlow'

export const Route = createFileRoute('/_authed/play/$subtopicId')({
  component: PlayRoute,
})

function PlayRoute() {
  const { subtopicId } = Route.useParams()
  return <PlayFlow subtopicId={subtopicId} />
}
