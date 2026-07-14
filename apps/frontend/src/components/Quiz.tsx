import { useState } from 'react'
import type { QuizQuestion } from '../api/useScore'

interface QuizProps {
  quiz: QuizQuestion[]
  onSubmit: (answers: number[]) => void
}

/** Single-select multiple-choice quiz. Answers are option indices in question order. */
export function Quiz({ quiz, onSubmit }: QuizProps) {
  // answers[i] = chosen option index for question i, or -1 if unanswered.
  const [answers, setAnswers] = useState<number[]>(() => quiz.map(() => -1))

  const allAnswered = answers.length === quiz.length && answers.every((a) => a >= 0)

  const select = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev]
      next[questionIndex] = optionIndex
      return next
    })
  }

  if (quiz.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface/40 p-6">
        <p className="text-sm text-muted">No quiz for this one.</p>
        <button
          type="button"
          onClick={() => onSubmit([])}
          className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary"
        >
          Continue
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        {quiz.map((q, qi) => (
          <fieldset
            key={q._id}
            className="rounded-2xl border border-border bg-surface/40 p-6"
          >
            <legend className="sr-only">{q.question}</legend>
            <p className="mb-4 font-medium text-foreground">
              <span className="mr-2 text-accent">{qi + 1}.</span>
              {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, oi) => {
                const selected = answers[qi] === oi
                return (
                  <label
                    key={oi}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                      selected
                        ? 'border-accent bg-primary/10 text-foreground'
                        : 'border-border bg-background/40 text-muted hover:border-border hover:bg-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${qi}`}
                      value={oi}
                      checked={selected}
                      onChange={() => select(qi, oi)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-4 w-4 flex-none items-center justify-center rounded-full border ${
                        selected ? 'border-accent' : 'border-muted'
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-primary" />
                      )}
                    </span>
                    <span>{opt}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <button
        type="button"
        disabled={!allAnswered}
        onClick={() => onSubmit(answers)}
        className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
      >
        Submit answers
      </button>
    </div>
  )
}

export default Quiz
