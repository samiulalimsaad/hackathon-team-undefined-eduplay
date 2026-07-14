import { createFileRoute } from '@tanstack/react-router'
import { Leaderboard } from '../../pages/Leaderboard'

export const Route = createFileRoute('/_authed/leaderboard')({
  component: Leaderboard,
})
