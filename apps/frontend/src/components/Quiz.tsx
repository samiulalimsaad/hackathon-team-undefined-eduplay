import { useState } from 'react'
import { GameButton, GlassPanel } from './ui-game'
import { MarkdownText } from './ui-game/MarkdownText'

interface QuizQuestion {
  _id: string
  question: string
  options: string[]
}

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
      <GlassPanel className="p-6">
        <p className="text-sm text-cream/80">No quiz for this one.</p>
        <GameButton
          type="button"
          variant="primary"
          className="mt-4"
          onClick={() => onSubmit([])}
        >
          Continue
        </GameButton>
      </GlassPanel>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        {quiz.map((q, qi) => (
          <GlassPanel key={q._id} className="p-6">
            <fieldset>
              <legend className="sr-only">{q.question}</legend>
              <p className="mb-4 font-medium text-cream">
                <span className="mr-2 text-neon-cyan">{qi + 1}.</span>
                <MarkdownText content={q.question} />
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const selected = answers[qi] === oi
                  return (
                    <label
                      key={oi}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                        selected
                          ? 'border-neon-cyan bg-neon-cyan/20 text-cream'
                          : 'border-wood-border/50 bg-black/20 text-cream/80 hover:bg-black/10'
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
                          selected ? 'border-neon-cyan' : 'border-cream/40'
                        }`}
                      >
                        {selected && (
                          <span className="h-2 w-2 rounded-full bg-neon-cyan" />
                        )}
                      </span>
                      <MarkdownText content={opt} />
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </GlassPanel>
        ))}
      </div>

      <GameButton
        type="button"
        variant="primary"
        disabled={!allAnswered}
        onClick={() => onSubmit(answers)}
        className="w-full sm:w-auto"
      >
        Submit answers
      </GameButton>
    </div>
  )
}

export default Quiz
