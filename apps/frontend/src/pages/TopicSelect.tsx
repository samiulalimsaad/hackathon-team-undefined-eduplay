import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useTopics } from '../api/useTopics'
import { TopicMap, type TopicMapNode } from '../components/ui-game'
import { cn } from '../components/ui-game/cn'
import { staggerContainer, staggerItem } from '../lib/motion/variants'

const TOPIC_ICONS = [
  '🌿', '🌳', '🌴', '🍃', '🌺',
  '🎋', '🌵', '🌲', '🍂', '🌸',
]

export function TopicSelect() {
  const navigate = useNavigate()
  const { data, error, isLoading } = useTopics()
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const topics = useMemo(() => data?.topics ?? [], [data])

  const allCategories = useMemo(() => {
    const cats = new Set<string>()
    for (const topic of topics) {
      for (const sub of topic.subtopics) {
        for (const c of sub.categories) cats.add(c)
      }
    }
    return [...cats].sort()
  }, [topics])

  const mapNodes: TopicMapNode[] = useMemo(() => {
    return topics
      .map((topic, i) => {
        const subtopics = activeCategory
          ? topic.subtopics.filter((s) => s.categories.includes(activeCategory))
          : topic.subtopics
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
  }, [topics, activeCategory])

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
    <div className="space-y-3">
      <div className="mb-6 text-center">
        <h1 className="font-display text-3xl font-black tracking-tight">
          <span className="bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-transparent [-webkit-text-stroke:1px_rgb(var(--wood-border))]">
            Learning Jungle
          </span>
        </h1>
        <p className="mt-1 text-sm text-cream/70">
          Pick a branch and start your adventure
        </p>
      </div>

      {allCategories.length > 0 && (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-4 flex flex-wrap justify-center gap-2"
        >
          <motion.button
            variants={staggerItem}
            type="button"
            onClick={() => setActiveCategory(null)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition-colors',
              activeCategory === null
                ? 'border-gold bg-gold/20 text-gold'
                : 'border-wood-border/50 text-cream/60 hover:text-cream',
            )}
          >
            All
          </motion.button>
          {allCategories.map((cat) => (
            <motion.button
              key={cat}
              variants={staggerItem}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition-colors',
                activeCategory === cat
                  ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan'
                  : 'border-wood-border/50 text-cream/60 hover:text-cream',
              )}
            >
              {cat}
            </motion.button>
          ))}
        </motion.div>
      )}

      {mapNodes.length > 0 ? (
        <TopicMap
          topics={mapNodes}
          onLeafSelect={(node) =>
            navigate({ to: '/play/$subtopicId', params: { subtopicId: node.id } })
          }
        />
      ) : (
        <p className="py-10 text-center text-sm text-cream/60">
          No subtopics match “{activeCategory}” yet.
        </p>
      )}
    </div>
  )
}

export default TopicSelect
