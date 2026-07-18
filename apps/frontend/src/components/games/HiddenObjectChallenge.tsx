import { useMemo, useRef, useState } from 'react'
import type {
  HiddenObjectChallenge as HiddenObjectChallengeContent,
  HiddenObjectChallengeResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader, SceneCanvas } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Hidden Object Challenge — click every target object hidden among decoys in
 * a scene. Clicking a non-target object or empty space counts as a misclick.
 * This component never computes a score — the server re-derives correctness
 * from `foundIds` against the frozen `targets` list.
 */
export function HiddenObjectChallenge({
  content,
  onComplete,
}: GameProps<HiddenObjectChallengeContent>) {
  const [foundIds, setFoundIds] = useState<string[]>([])
  const [misclicks, setMisclicks] = useState(0)
  const [flashId, setFlashId] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const { play } = useSoundEffects()
  const startedAtRef = useRef(Date.now())

  const foundSet = useMemo(() => new Set(foundIds), [foundIds])
  const targetSet = useMemo(() => new Set(content.targets), [content.targets])
  const allFound = content.targets.every((id) => foundSet.has(id))

  const registerMisclick = () => {
    setMisclicks((n) => n + 1)
    play('mismatch')
    setShake(true)
    setTimeout(() => setShake(false), 350)
  }

  const handleHotspotClick = (id: string) => {
    if (foundSet.has(id)) return
    if (!targetSet.has(id)) {
      registerMisclick()
      setFlashId(id)
      setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 350)
      return
    }
    play('match-success')
    setFoundIds((prev) => [...prev, id])
  }

  const handleMiss = () => registerMisclick()

  const handleReset = () => {
    setFoundIds([])
    setMisclicks(0)
    setFlashId(null)
    startedAtRef.current = Date.now()
  }

  const handleSubmit = () => {
    const result: HiddenObjectChallengeResult = {
      foundIds,
      misclicks,
      timeMs: Date.now() - startedAtRef.current,
    }
    onComplete(result)
  }

  const hotspots = content.objects.map((o) => ({
    id: o.id,
    x: o.bounds.x + o.bounds.w / 2,
    y: o.bounds.y + o.bounds.h / 2,
    width: o.bounds.w,
    height: o.bounds.h,
    muted: flashId === o.id,
  }))

  return (
    <GameShell
      title={content.prompt ?? `Find ${content.targets.length} hidden objects`}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allFound}
      engine="hidden-object-challenge"
    >
      <GameHeader
        progress={content.targets.length ? foundIds.length / content.targets.length : 0}
        stats={[
          { label: 'found', value: `${foundIds.length}/${content.targets.length}` },
          { label: 'misclicks', value: misclicks },
        ]}
      />

      <div className={`transition-transform duration-200 ${shake ? 'animate-[shake_0.35s_ease-in-out]' : ''}`}>
        <SceneCanvas
          background={content.scene.background}
          hotspots={hotspots}
          foundIds={foundSet}
          onHotspotClick={handleHotspotClick}
          onMiss={handleMiss}
        />
      </div>

      <p className="mt-3 text-center text-xs text-cream/70">
        Find: {content.targets
          .map((id) => content.objects.find((o) => o.id === id)?.label ?? id)
          .join(', ')}
      </p>
    </GameShell>
  )
}

export default HiddenObjectChallenge
