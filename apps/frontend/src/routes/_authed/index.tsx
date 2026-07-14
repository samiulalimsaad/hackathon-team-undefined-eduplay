import { createFileRoute } from '@tanstack/react-router'
import { TopicSelect } from '../../pages/TopicSelect'

export const Route = createFileRoute('/_authed/')({
  component: TopicSelect,
})
