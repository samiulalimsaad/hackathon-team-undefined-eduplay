import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTopics } from '../api/useTopics'
import { resolveTopic } from '../api/useTopicResolve'
import { TopicMap, GameButton, Modal, type TopicMapNode } from '../components/ui-game'

const TOPIC_ICONS = [
  '🌿', '🌳', '🌴', '🍃', '🌺',
  '🎋', '🌵', '🌲', '🍂', '🌸',
]

export function TopicSelect() {
  const navigate = useNavigate()
  const { data, error, isLoading } = useTopics()
  const [detailOpen, setDetailOpen] = useState(false)

  const [customOpen, setCustomOpen] = useState(false)
  const [topicName, setTopicName] = useState('')
  const [subtopicName, setSubtopicName] = useState('')
  const [resolving, setResolving] = useState(false)
  const [resolveError, setResolveError] = useState<string | null>(null)

  const hasCustomNames = topicName.trim().length > 0 && subtopicName.trim().length > 0

  const handleCustomPlay = async () => {
    if (!hasCustomNames) return
    setResolving(true)
    setResolveError(null)
    try {
      const { subtopicId } = await resolveTopic(topicName.trim(), subtopicName.trim())
      navigate({ to: '/play/$subtopicId', params: { subtopicId } })
    } catch {
      setResolveError('Could not find or create that topic. Please try again.')
      setResolving(false)
    }
  }

  const topics = useMemo(() => data?.topics ?? [], [data])

  const mapNodes: TopicMapNode[] = useMemo(() => {
    return topics
      .map((topic, i) => {
        const subtopics = topic.subtopics
        const completedCount = topic.subtopics.filter((s) => s.completed).length
        const total = topic.subtopics.length
        const progress = total > 0 ? completedCount / total : 0

        return {
          id: topic.id,
          label: topic.name,
          icon: TOPIC_ICONS[i % TOPIC_ICONS.length],
          locked: topic.subtopics.every((s) => s.locked),
          completed: total > 0 && completedCount === total,
          progress,
          subtopics: subtopics.map((sub, subIndex) => ({
            id: sub.id,
            label: `${subIndex + 1}. ${sub.name}`,
            tags: sub.categories,
            locked: sub.locked,
            completed: sub.completed,
            meta: sub.completed ? (
              <span className="text-gold" title={`Best score: ${sub.bestScore}`}>
                ✓ {sub.bestScore}
              </span>
            ) : undefined,
          })),
        }
      })
      .filter((topic) => topic.subtopics.length > 0)
  }, [topics])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="animate-pulse text-sm text-cream/70">Loading jungle map…</p>
      </div>
    )
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load topics.
      </p>
    )
  }

  if (topics.length === 0) {
    return (
      <p className="py-20 text-center text-sm text-cream/70">
        No topics available yet.
      </p>
    )
  }

  return (
    <div className="game-scrollbar relative flex h-full min-h-0 flex-col overflow-y-auto overflow-x-hidden pr-1 pt-4 pb-6">
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {!detailOpen && (
          <div className="mb-4 shrink-0 text-center">
            <h1 className="font-display text-3xl font-black tracking-tight">
              <span className="bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-transparent [-webkit-text-stroke:1px_rgb(var(--wood-border))]">
                Learning Jungle
              </span>
            </h1>
            <p className="mt-1 text-sm text-cream/70">
              Pick a branch and start your adventure
            </p>
          </div>
        )}

        {mapNodes.length > 0 ? (
          <div className="min-h-0 flex-1">
            <TopicMap
              topics={mapNodes}
              onExpandedChange={setDetailOpen}
              onLeafSelect={(node) =>
                navigate({ to: '/play/$subtopicId', params: { subtopicId: node.id } })
              }
            />
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-cream/60">
            No subtopics available yet.
          </p>
        )}

        {!detailOpen && (
          <div className="mt-4 shrink-0 text-center">
            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              className="font-display rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood px-6 py-2 text-sm font-bold uppercase tracking-wide text-cream shadow-[inset_0_2px_0_rgb(255,255,255/0.25),inset_0_-2px_0_rgb(0,0,0/0.2)] transition-all hover:brightness-110"
            >
              Play a custom topic
            </button>
          </div>
        )}
      </div>

      <Modal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        labelledBy="custom-topic-title"
        className="max-w-sm space-y-4 p-6"
      >
        <h2 id="custom-topic-title" className="font-display text-lg font-bold text-cream">
          Custom Topic
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void handleCustomPlay()
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <label htmlFor="customTopicName" className="text-sm text-cream">
              Topic
            </label>
            <input
              id="customTopicName"
              type="text"
              value={topicName}
              onChange={(e) => {
                setTopicName(e.target.value)
                setResolveError(null)
              }}
              placeholder="e.g. CSS"
              autoComplete="off"
              required
              className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream placeholder:text-cream/50 outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="customSubtopicName" className="text-sm text-cream">
              Subtopic
            </label>
            <input
              id="customSubtopicName"
              type="text"
              value={subtopicName}
              onChange={(e) => {
                setSubtopicName(e.target.value)
                setResolveError(null)
              }}
              placeholder="e.g. Flexbox centering"
              autoComplete="off"
              required
              className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream placeholder:text-cream/50 outline-none focus:border-primary"
            />
          </div>

          {resolveError && (
            <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {resolveError}
            </p>
          )}

          <GameButton
            type="submit"
            variant="primary"
            silent
            disabled={!hasCustomNames || resolving}
            className="w-full"
          >
            {resolving ? 'Loading…' : 'Play'}
          </GameButton>
        </form>
      </Modal>
    </div>
  )
}

export default TopicSelect
