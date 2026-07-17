import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useCareerPath } from '../api/useCareerPaths'
import { useCareerPathStore } from '../store/careerPathStore'
import { WoodFrameButton } from '../components/ui-game'
import { BackLink } from '../components/BackLink'
import { CareerPathWizard } from '../components/career/CareerPathWizard'
import { CareerPathsList } from '../components/career/CareerPathsList'
import { CareerPathMap } from '../components/career/CareerPathMap'

/**
 * Top-level "Grow Career" page. With no `pathId`, shows the "My Career Paths"
 * list plus a "Create New" button (creation itself lives on the separate
 * `/grow-career/new` route). With a `pathId`, shows the map/play view for
 * that path, with an "Edit" toggle into the wizard. `pathId` is threaded in
 * from the route file (which owns `Route.useSearch()`) rather than read here
 * directly, to avoid a circular import between this page and its route
 * file — matching the pattern in routes/_authed/play.$subtopicId.tsx.
 */
export function GrowCareer({ pathId }: { pathId: string | null }) {
  const { data: existingPath } = useCareerPath(pathId)
  const navigate = useNavigate()
  const [mode, setMode] = useState<'play' | 'edit'>('play')
  const [modeResetForPathId, setModeResetForPathId] = useState(pathId)
  if (pathId !== modeResetForPathId) {
    setModeResetForPathId(pathId)
    setMode('play')
  }

  const title = useCareerPathStore((s) => s.title)
  const startEditPath = useCareerPathStore((s) => s.startEditPath)
  const reset = useCareerPathStore((s) => s.reset)

  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) return
    if (pathId && existingPath) {
      startEditPath(existingPath)
      initializedRef.current = true
    }
  }, [pathId, existingPath, startEditPath])

  useEffect(() => {
    return () => reset()
  }, [reset])

  if (!pathId) {
    return (
      <div className="space-y-6 pt-4 pb-16">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold tracking-tight text-cream">My Career Paths</h1>
          <WoodFrameButton label="Create New" onClick={() => navigate({ to: '/grow-career/new' })} />
        </div>
        <CareerPathsList />
      </div>
    )
  }

  if (mode === 'play') {
    return (
      <div className="space-y-10 pt-4 pb-16">
        <BackLink to="/grow-career" label="Back to My Career Paths" />

        <div className="space-y-1 text-center">
          <h1 className="font-display text-2xl font-bold tracking-tight text-cream">
            {existingPath?.title ?? 'Career Path'}
          </h1>
          <p className="text-sm text-cream/70">Pick a career, then play a skill.</p>
        </div>

        <div className="flex justify-center">
          <WoodFrameButton label="Edit" onClick={() => setMode('edit')} />
        </div>

        {existingPath ? (
          <CareerPathMap path={existingPath} />
        ) : (
          <p className="animate-pulse text-center text-sm text-cream/70">Loading career path…</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-10 pt-4 pb-16">
      <BackLink to="/grow-career" label="Back to My Career Paths" />

      <div className="space-y-1 text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-cream">
          {title ? `Editing: ${title}` : 'Grow Your Career'}
        </h1>
        <p className="text-sm text-cream/70">Build a plan of careers and skills to learn.</p>
      </div>

      <div className="flex justify-center">
        <WoodFrameButton label="Back to map" onClick={() => setMode('play')} />
      </div>

      <CareerPathWizard />
    </div>
  )
}

export default GrowCareer
