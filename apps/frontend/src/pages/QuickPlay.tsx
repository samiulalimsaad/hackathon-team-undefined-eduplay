import { useState, useMemo, useRef } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { resolveTopic } from '../api/useTopicResolve'
import { useGameShells, getCategoriesFromShells } from '../api/useGameShells'
import {
  MissionGrid,
  TopicTerminal,
  MissionTypeSelector,
  LaunchButton,
  MissionCursor,
  useTiltParallax,
  type GameTypeMode,
} from '../components/ui-game'
import { useSoundEffects } from '../lib/sound/useSoundEffects'
import { fadeUp, hudScan, panelUnlock } from '../lib/motion/variants'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function QuickPlay() {
  const navigate = useNavigate()
  const { data: shellsData } = useGameShells()
  const { play } = useSoundEffects()
  const reducedMotion = useReducedMotion()
  const terminalRef = useRef<HTMLDivElement>(null)
  const selectorRef = useRef<HTMLDivElement>(null)
  const terminalTilt = useTiltParallax(terminalRef)
  const selectorTilt = useTiltParallax(selectorRef)

  const [topicName, setTopicName] = useState('')
  const [subtopicName, setSubtopicName] = useState('')
  const [gameTypeMode, setGameTypeMode] = useState<GameTypeMode>('category')
  const [selectedCategory, setSelectedCategory] = useState<string>('any')
  const [selectedEngine, setSelectedEngine] = useState<string>('any')
  const [resolving, setResolving] = useState(false)
  const [resolved, setResolved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const allCategories = useMemo(() => {
    const shells = shellsData?.gameShells ?? []
    return getCategoriesFromShells(shells)
  }, [shellsData])

  const availableEngines = useMemo(() => {
    return shellsData?.gameShells?.map((s) => s.engineId) ?? []
  }, [shellsData])

  const hasNames = topicName.trim().length > 0 && subtopicName.trim().length > 0
  const canPlay = hasNames

  const handlePlay = async () => {
    if (!hasNames) return
    setResolving(true)
    setResolved(false)
    setError(null)
    try {
      const { subtopicId } = await resolveTopic(
        topicName.trim(),
        subtopicName.trim(),
      )
      setResolved(true)
      play('terminal-lock')
      play('page-transition')
      navigate({
        to: '/play/$subtopicId',
        params: { subtopicId },
        search: {
          category: gameTypeMode === 'category' ? selectedCategory : undefined,
          engine: gameTypeMode === 'engine' ? selectedEngine : undefined,
        } as Record<string, string | undefined>,
      })
    } catch {
      setError('topic not found, try again')
      play('terminal-error')
    } finally {
      setResolving(false)
    }
  }

  const showCursor = !reducedMotion

  return (
    <div className="relative mx-auto max-w-4xl space-y-6 pt-4 pb-16">
      <MissionGrid />
      {showCursor && <MissionCursor />}

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="space-y-2 text-center"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-cream/70">
          Quick Play // Terminal
        </p>
        <h1 className="font-display bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
          Mission Briefing
        </h1>
        <div className="mx-auto h-px w-32 overflow-hidden rounded-full bg-wood-border/40">
          <motion.div
            variants={hudScan}
            initial="hidden"
            animate="visible"
            className="h-full bg-neon-cyan"
          />
        </div>
        <p className="text-sm text-muted">
          Enter a topic and subtopic, choose a mission type — then launch.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          ref={terminalRef}
          style={terminalTilt.style}
          onPointerMove={terminalTilt.onPointerMove}
          onPointerLeave={terminalTilt.onPointerLeave}
        >
          <TopicTerminal
            topicName={topicName}
            subtopicName={subtopicName}
            onTopicChange={(v) => {
              setTopicName(v)
              setError(null)
              setResolved(false)
            }}
            onSubtopicChange={(v) => {
              setSubtopicName(v)
              setError(null)
              setResolved(false)
            }}
            resolving={resolving}
            resolved={resolved}
            error={error}
          />
        </motion.div>

        <AnimatePresence>
          {hasNames && (
            <motion.div
              ref={selectorRef}
              style={selectorTilt.style}
              onPointerMove={selectorTilt.onPointerMove}
              onPointerLeave={selectorTilt.onPointerLeave}
              variants={panelUnlock}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="rounded-2xl border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood p-6 shadow-[inset_0_2px_0_rgb(255,255,255/0.25),inset_0_-2px_0_rgb(0,0,0/0.2)]"
            >
              <MissionTypeSelector
                mode={gameTypeMode}
                onModeChange={setGameTypeMode}
                categories={allCategories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                selectedEngine={selectedEngine}
                onSelectEngine={setSelectedEngine}
                availableEngines={availableEngines}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {hasNames && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex justify-center lg:justify-end"
          >
            <LaunchButton
              onClick={() => void handlePlay()}
              disabled={!canPlay || resolving}
              charging={resolving}
              error={!!error}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default QuickPlay
