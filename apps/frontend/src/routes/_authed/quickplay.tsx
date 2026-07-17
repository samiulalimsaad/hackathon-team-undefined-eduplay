import { createFileRoute } from '@tanstack/react-router'
import { QuickPlay } from '../../pages/QuickPlay'

export const Route = createFileRoute('/_authed/quickplay')({
  component: QuickPlay,
})
