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
 * a themed scene. Objects are rendered as physical items (paper notes, tags,
 * stickers, signs, badges) scattered on a surface (corkboard, desk, etc.).
 * The player must scan the scene to find and click the correct targets.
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
    label: o.label,
  }))

  const theme = content.scene.theme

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

      {/* Scene with themed frame */}
      <div
        className={`relative rounded-xl overflow-hidden ${shake ? 'animate-[shake_0.35s_ease-in-out]' : ''}`}
        style={{
          border: theme === 'corkboard' ? '6px solid #5C3A1E'
            : theme === 'desk' ? '6px solid #3E2723'
            : theme === 'workshop' ? '4px solid #546E7A'
            : theme === 'shelf' ? '6px solid #4E342E'
            : theme === 'chalkboard' ? '4px solid #1B3D2F'
            : '4px solid rgba(0,0,0,0.15)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}
      >
        <SceneCanvas
          background={content.scene.background}
          hotspots={hotspots}
          foundIds={foundSet}
          onHotspotClick={handleHotspotClick}
          onMiss={handleMiss}
          sceneTheme={theme}
        />
      </div>
    </GameShell>
  )
}

export default HiddenObjectChallenge
