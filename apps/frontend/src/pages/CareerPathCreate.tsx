import { useEffect, useRef } from 'react'
import { useCareerPathStore } from '../store/careerPathStore'
import { GlassPanel } from '../components/ui-game'
import { BackLink } from '../components/BackLink'
import { CareerPathWizard } from '../components/career/CareerPathWizard'

/** `/grow-career/new` — creation wizard for a brand-new career path. */
export function CareerPathCreate() {
  const startNewPath = useCareerPathStore((s) => s.startNewPath)
  const reset = useCareerPathStore((s) => s.reset)

  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) return
    startNewPath()
    initializedRef.current = true
  }, [startNewPath])

  useEffect(() => {
    return () => reset()
  }, [reset])

  return (
    <div className="space-y-10 pt-4 pb-16">
      <BackLink to="/grow-career" label="Back to My Career Paths" />

      <div className="space-y-1 text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-cream">Grow Your Career</h1>
        <p className="text-sm text-cream/70">Build a plan of careers and skills to learn.</p>
      </div>

      <GlassPanel glow="gold" className="space-y-6 p-5 sm:p-6">
        <CareerPathWizard />
      </GlassPanel>
    </div>
  )
}

export default CareerPathCreate
