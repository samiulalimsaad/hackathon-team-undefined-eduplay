import { useNavigate } from '@tanstack/react-router'
import { useTopics, type Subtopic } from '../api/useTopics'

/** Home screen: topics with a responsive grid of subtopic cards. */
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
    <div className="space-y-10">
      {topics.map((topic) => (
        <section key={topic.id} className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {topic.name}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topic.subtopics.map((sub) => (
              <SubtopicCard key={sub.id} subtopic={sub} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function SubtopicCard({ subtopic }: { subtopic: Subtopic }) {
  const navigate = useNavigate()
  const { id, name, categories, completed, bestScore, locked } = subtopic
  const categoryLabel = categories.length ? categories.join(' · ') : 'Any style'

  const baseClass =
    'rounded-2xl border border-border bg-surface/40 p-5 text-left transition-colors'

  if (locked) {
    return (
      <div
        className={`${baseClass} cursor-not-allowed opacity-50`}
        aria-disabled="true"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-foreground">{name}</h3>
          <span className="text-muted" title="Locked">
            🔒
          </span>
        </div>
        <p className="mt-2 text-xs uppercase tracking-wide text-muted">
          {categoryLabel}
        </p>
        <p className="mt-3 text-xs text-muted">Locked</p>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() =>
        navigate({ to: '/play/$subtopicId', params: { subtopicId: id } })
      }
      className={`${baseClass} hover:border-primary/60 hover:bg-surface`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-foreground">{name}</h3>
        {completed && (
          <span className="text-success" title="Completed">
            ✓
          </span>
        )}
      </div>
      <p className="mt-2 text-xs uppercase tracking-wide text-accent">
        {categoryLabel}
      </p>
      <p className="mt-3 text-xs text-muted">
        {completed ? `Best score: ${bestScore}` : 'Not started'}
      </p>
    </button>
  )
}

export default TopicSelect
