import { createFileRoute } from '@tanstack/react-router'
import { Onboarding } from '../../pages/Onboarding'

export const Route = createFileRoute('/_authed/onboarding')({
  component: Onboarding,
})
