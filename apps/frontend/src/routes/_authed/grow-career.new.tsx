import { createFileRoute } from '@tanstack/react-router'
import { CareerPathCreate } from '../../pages/CareerPathCreate'

export const Route = createFileRoute('/_authed/grow-career/new')({
  component: CareerPathCreate,
})
