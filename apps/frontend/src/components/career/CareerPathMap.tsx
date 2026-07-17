import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { CareerPath } from '@eduplay/schemas'
import { resolveTopic } from '../../api/useTopicResolve'
import { TopicMap, type TopicMapNode, type TreeNode } from '../ui-game'

const CAREER_ICONS = ['💼', '🚀', '🛠️', '📊', '🎯', '🧪', '🎨', '📡', '🏗️', '🧭']

/** Same node-trail map UI as the jungle topic map, driven by a saved career path's items/subtopics. */
export function CareerPathMap({ path }: { path: CareerPath }) {
  const navigate = useNavigate()
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [playError, setPlayError] = useState<string | null>(null)

  const nameById = useMemo(() => {
    const map = new Map<string, { topicName: string; subtopicName: string }>()
    for (const item of path.items) {
      for (const subtopic of item.subtopics) {
        map.set(subtopic.id, { topicName: item.name, subtopicName: subtopic.name })
      }
    }
    return map
  }, [path.items])

  const mapNodes: TopicMapNode[] = useMemo(() => {
    return path.items
      .map((item, i) => ({
        id: item.id,
        label: item.name,
        icon: CAREER_ICONS[i % CAREER_ICONS.length],
        locked: false,
        completed: false,
        progress: 0,
        subtopics: item.subtopics.map((subtopic): TreeNode => ({
          id: subtopic.id,
          label: subtopic.name,
          tags: subtopic.rationale ? [subtopic.rationale] : undefined,
          locked: resolvingId !== null && resolvingId !== subtopic.id,
          completed: false,
        })),
      }))
      .filter((item) => item.subtopics.length > 0)
  }, [path.items, resolvingId])

  const handleLeafSelect = async (node: TreeNode) => {
    const names = nameById.get(node.id)
    if (!names) return
    setResolvingId(node.id)
    setPlayError(null)
    try {
      const { subtopicId } = await resolveTopic(names.topicName, names.subtopicName)
      navigate({ to: '/play/$subtopicId', params: { subtopicId } })
    } catch {
      setPlayError('Could not load that skill. Please try again.')
      setResolvingId(null)
    }
  }

  if (mapNodes.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-cream/60">
        No skills mapped yet — edit this path to add some.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {playError && (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {playError}
        </p>
      )}
      {resolvingId && (
        <p className="text-center text-xs text-cream/60 animate-pulse">Loading challenge…</p>
      )}
      <TopicMap topics={mapNodes} onLeafSelect={(node) => void handleLeafSelect(node)} />
    </div>
  )
}

export default CareerPathMap
