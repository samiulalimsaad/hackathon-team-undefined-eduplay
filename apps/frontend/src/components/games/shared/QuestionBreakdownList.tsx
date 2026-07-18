import { ENGINE_META } from '@eduplay/schemas'
import type { QuestionResult } from '../../../api/useScore'

interface QuestionBreakdownListProps {
  perQuestion: QuestionResult[]
}

/**
 * Per-question review: correctness, points, and (when the server provided
 * them) what the player answered vs. the correct answer. Shared by the
 * results modal, the learning-card page, and attempt history so all three
 * render the same breakdown.
 */
export function QuestionBreakdownList({ perQuestion }: QuestionBreakdownListProps) {
  if (perQuestion.length === 0) return null

  return (
    <div className="space-y-2">
      {perQuestion.map((q, i) => {
        const meta = ENGINE_META[q.engine as keyof typeof ENGINE_META]
        return (
          <div
            key={i}
            className="rounded-lg border border-wood-border/30 bg-black/10 px-3 py-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                  q.correct
                    ? 'bg-success/20 text-success'
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {q.correct ? '✓' : '✗'}
                </span>
                <span className="text-xs text-cream/85">
                  Q{i + 1}
                </span>
                {meta && (
                  <span className="text-xs text-cream/60">
                    {meta.icon} {meta.name}
                  </span>
                )}
              </div>
              <span className={`text-xs font-medium ${
                q.correct ? 'text-success' : 'text-red-400'
              }`}>
                {q.score} pts
              </span>
            </div>
            {(q.userAnswer || q.correctAnswer) && (
              <div className="mt-1.5 space-y-0.5 pl-7 text-xs">
                {q.userAnswer && (
                  <p className="text-cream/70">
                    <span className="text-cream/50">Your answer:</span> {q.userAnswer}
                  </p>
                )}
                {q.correctAnswer && (
                  <p className="text-success/90">
                    <span className="text-cream/50">Correct answer:</span> {q.correctAnswer}
                  </p>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default QuestionBreakdownList
