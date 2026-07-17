import { createFileRoute } from '@tanstack/react-router'
import { PersonalGrowth } from '../../pages/PersonalGrowth'

export const Route = createFileRoute('/_authed/growth')({
  component: PersonalGrowth,
})
