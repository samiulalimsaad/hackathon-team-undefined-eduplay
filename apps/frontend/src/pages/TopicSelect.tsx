import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useTopics, type Subtopic } from '../api/useTopics'
import { GameCard } from '../components/ui-game'
import { staggerContainer } from '../lib/motion/variants'

/** Game lobby: topics with a responsive grid of subtopic cards. */
export function TopicSelect() {
  const { data, error, isLoading } = useTopics()

  if (isLoading) {
    return <p className="animate-pulse text-sm text-muted">Loading topics…</p>
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load topics.
      </p>
    )
  }

  const topics = data?.topics ?? []

  if (topics.length === 0) {
    return <p className="text-sm text-muted">No topics available yet.</p>
  }

  return (
    <div className="space-y-12">
      {topics.map((topic) => (
        <section key={topic.id} className="space-y-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            {topic.name}
          </h2>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {topic.subtopics.map((sub) => (
              <SubtopicCard key={sub.id} subtopic={sub} />
            ))}
          </motion.div>
        </section>
      ))}
    </div>
  )
}

function SubtopicCard({ subtopic }: { subtopic: Subtopic }) {
  const navigate = useNavigate()
  const { id, name, categories, completed, bestScore, locked } = subtopic
  const categoryLabel = categories.length ? categories.join(' · ') : 'Any style'

  return (
    <GameCard
      locked={locked}
      completed={completed}
      onClick={() =>
        navigate({ to: '/play/$subtopicId', params: { subtopicId: id } })
      }
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display font-semibold text-foreground">{name}</h3>
        {locked && (
          <span className="text-muted" title="Locked">
            🔒
          </span>
        )}
        {!locked && completed && (
          <span className="text-gold" title="Completed">
            ✓
          </span>
        )}
      </div>
      <p
        className={`mt-2 text-xs uppercase tracking-wide ${locked ? 'text-muted' : 'text-accent'}`}
      >
        {categoryLabel}
      </p>
      <p className="mt-3 text-xs text-muted">
        {locked
          ? 'Locked'
          : completed
            ? `Best score: ${bestScore}`
            : 'Not started'}
      </p>
    </GameCard>
  )
}

export default TopicSelect
