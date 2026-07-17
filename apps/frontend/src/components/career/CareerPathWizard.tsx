import { useCareerPathStore } from '../../store/careerPathStore'
import { Stepper, type StepperStep } from '../ui-game'
import { WizardStepItems } from './WizardStepItems'
import { WizardStepSubtopics } from './WizardStepSubtopics'
import { WizardStepReview } from './WizardStepReview'

const STEPS: StepperStep[] = [
  { key: 'search-items', label: 'Careers' },
  { key: 'search-subtopics', label: 'Skills' },
  { key: 'review', label: 'Review' },
]

/** Stepper + active step for the career-path creation/edit wizard. Assumes the store has already been seeded via `startNewPath()`/`startEditPath()`. */
export function CareerPathWizard() {
  const step = useCareerPathStore((s) => s.step)
  const phase = useCareerPathStore((s) => s.phase)
  const error = useCareerPathStore((s) => s.error)
  const selectedItems = useCareerPathStore((s) => s.selectedItems)
  const subtopicsByItem = useCareerPathStore((s) => s.subtopicsByItem)
  const goToStep = useCareerPathStore((s) => s.goToStep)

  const totalSubtopics = Object.values(subtopicsByItem).reduce((sum, arr) => sum + arr.length, 0)
  const reachedKeys = ['search-items']
  if (selectedItems.length > 0) reachedKeys.push('search-subtopics')
  if (totalSubtopics >= 1) reachedKeys.push('review')

  return (
    <>
      <Stepper
        steps={STEPS}
        currentKey={step}
        reachedKeys={reachedKeys}
        onStepClick={(key) => goToStep(key as typeof step)}
      />

      {phase === 'error' && error && (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">{error}</p>
      )}

      {step === 'search-items' && <WizardStepItems />}
      {step === 'search-subtopics' && <WizardStepSubtopics />}
      {step === 'review' && <WizardStepReview />}
    </>
  )
}

export default CareerPathWizard
