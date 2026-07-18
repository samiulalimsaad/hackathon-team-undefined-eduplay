import { useCallback, useMemo, useState } from 'react'
import type {
  PathConnect as PathConnectContent,
  PathConnectResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/** Extra taps allowed beyond the correct path's exact length before energy runs out. */
const ENERGY_SLACK = 3

/** Maximum wrong submissions allowed before the correct path is revealed. */
const MAX_WRONG_ATTEMPTS = 3

/**
 * Path Connect — tap nodes in sequence to trace the correct path across a
 * fogged SVG node graph (REAL). Only the current node and its immediate
 * neighbors are ever visible — the rest of the graph stays hidden, so the
 * player can't visually scan for "whichever branch doesn't dead-end" and
 * has to read node labels instead. Each tap spends energy from a fixed
 * budget; running out before reaching the end locks further taps until
 * Reset (free, unlimited). `correctPath` is NEVER revealed. This component
 * does NOT compute a score — the server re-derives truth from `correctPath`.
 */
export function PathConnect({ content, onComplete }: GameProps<PathConnectContent>) {
  const [path, setPath] = useState<string[]>([])
  const [movesUsed, setMovesUsed] = useState(0)
  const [outOfEnergy, setOutOfEnergy] = useState(false)
  const [fizzle, setFizzle] = useState(false)
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [showWrongOverlay, setShowWrongOverlay] = useState(false)
  const [gameLocked, setGameLocked] = useState(false)
  const { play } = useSoundEffects()

  const nodeById = useMemo(
    () => new Map(content.nodes.map((n) => [n.id, n])),
    [content.nodes],
  )

  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const edge of content.edges) {
      if (!map.has(edge.from)) map.set(edge.from, new Set())
      if (!map.has(edge.to)) map.set(edge.to, new Set())
      map.get(edge.from)!.add(edge.to)
      map.get(edge.to)!.add(edge.from)
    }
    return map
  }, [content.edges])

  const energyBudget = content.correctPath.length + ENERGY_SLACK
  const energyLeft = Math.max(0, energyBudget - movesUsed)

  const lastNodeId = path[path.length - 1]
  const canCheck = path.length === content.correctPath.length && !gameLocked
  const canSubmit = path.length >= 1 && !gameLocked

  const isCorrectPath = useCallback(
    (playerPath: string[]): boolean =>
      playerPath.length === content.correctPath.length &&
      playerPath.every((id, i) => id === content.correctPath[i]),
    [content.correctPath],
  )

  const isTappable = (nodeId: string): boolean => {
    if (outOfEnergy || gameLocked) return false
    if (path.length >= content.correctPath.length) return false
    if (path.includes(nodeId)) return false
    if (path.length === 0) return nodeId === content.startNodeId
    return adjacency.get(lastNodeId)?.has(nodeId) ?? false
  }

  // Fog of war: only render nodes on the path so far, or currently reachable
  // from the last tapped node. Everything else stays hidden.
  const visibleNodeIds = useMemo(() => {
    const visible = new Set<string>(path)
    if (path.length === 0) {
      visible.add(content.startNodeId)
    } else {
      for (const next of adjacency.get(lastNodeId) ?? []) visible.add(next)
    }
    return visible
  }, [path, adjacency, lastNodeId, content.startNodeId])

  // When game is locked (max wrong attempts), reveal the correct path nodes.
  const revealedNodeIds = useMemo(() => {
    if (!gameLocked) return new Set<string>()
    return new Set(content.correctPath)
  }, [gameLocked, content.correctPath])

  const revealedEdgeSet = useMemo(() => {
    if (!gameLocked) return new Set<string>()
    const set = new Set<string>()
    for (let i = 0; i < content.correctPath.length - 1; i++) {
      set.add(`${content.correctPath[i]}->${content.correctPath[i + 1]}`)
    }
    return set
  }, [gameLocked, content.correctPath])

  const isEdgeRevealed = (from: string, to: string) =>
    revealedEdgeSet.has(`${from}->${to}`) || revealedEdgeSet.has(`${to}->${from}`)

  const handleNodeTap = (nodeId: string) => {
    if (!isTappable(nodeId)) return
    const newPath = [...path, nodeId]
    const nextMoves = movesUsed + 1
    const reachedEnd = nodeId === content.endNodeId
    setMovesUsed(nextMoves)
    setPath(newPath)

    if (reachedEnd) {
      play('match-success')
      return
    }

    const hasNextMove = [...(adjacency.get(nodeId) ?? [])].some(
      (n) => !newPath.includes(n),
    )
    const remaining = energyBudget - nextMoves
    if (remaining <= 0) {
      setOutOfEnergy(true)
      play('terminal-error')
      setFizzle(true)
      setTimeout(() => setFizzle(false), 400)
    } else if (!hasNextMove) {
      play('mismatch')
      setFizzle(true)
      setTimeout(() => setFizzle(false), 400)
    } else {
      play('button-click')
    }
  }

  const handleReset = () => {
    setPath([])
    setMovesUsed(0)
    setOutOfEnergy(false)
    setFizzle(false)
    setShowWrongOverlay(false)
  }

  const handleTryAgain = () => {
    setShowWrongOverlay(false)
    handleReset()
  }

  const handleCheck = () => {
    if (isCorrectPath(path)) {
      play('match-success')
      onComplete({ path } satisfies PathConnectResult)
      return
    }

    // Wrong answer — penalize.
    const nextWrong = wrongAttempts + 1
    setWrongAttempts(nextWrong)
    play('mismatch')
    setFizzle(true)
    setTimeout(() => setFizzle(false), 400)

    if (nextWrong >= MAX_WRONG_ATTEMPTS) {
      setGameLocked(true)
      setShowWrongOverlay(true)
    } else {
      setShowWrongOverlay(true)
    }
  }

  const handleSubmit = () => {
    onComplete({ path } satisfies PathConnectResult)
  }

  /** Greedy word-wrap so long node labels don't overrun into neighboring nodes. */
  const wrapLabel = (label: string, maxCharsPerLine = 8): string[] => {
    const words = label.split(' ')
    const lines: string[] = []
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (current && candidate.length > maxCharsPerLine) {
        lines.push(current)
        current = word
      } else {
        current = candidate
      }
    }
    if (current) lines.push(current)
    return lines.slice(0, 2)
  }

  const isEdgeTraversed = (from: string, to: string) => {
    for (let i = 0; i < path.length - 1; i++) {
      if (
        (path[i] === from && path[i + 1] === to) ||
        (path[i] === to && path[i + 1] === from)
      ) {
        return true
      }
    }
    return false
  }

  // When game is locked, reveal all nodes/edges on the correct path.
  const allVisibleNodeIds = useMemo(() => {
    if (!gameLocked) return visibleNodeIds
    const merged = new Set(visibleNodeIds)
    for (const id of revealedNodeIds) merged.add(id)
    return merged
  }, [gameLocked, visibleNodeIds, revealedNodeIds])

  const visibleEdges = content.edges.filter(
    (edge) => allVisibleNodeIds.has(edge.from) && allVisibleNodeIds.has(edge.to),
  )
  const visibleNodes = content.nodes.filter((node) => allVisibleNodeIds.has(node.id))

  // Node coordinates are absolute positions in the full (unrevealed) graph's
  // 0-1 layout space. Fog of war only ever renders a handful of them, so a
  // fixed viewBox leaves most of the panel empty whenever the currently-
  // visible subset happens to sit in one corner. Fit the viewBox to the
  // visible nodes' bounding box (with padding, aspect-locked to match the
  // 4:3 container) so whatever's on screen always fills the panel.
  const VIEW_W = 100
  const VIEW_H = 75
  const PADDING = 14
  const viewBox = useMemo(() => {
    const points = visibleNodes.map((n) => ({ x: n.x * VIEW_W, y: n.y * VIEW_H }))
    if (points.length === 0) return `0 0 ${VIEW_W} ${VIEW_H}`

    const minX = Math.min(...points.map((p) => p.x))
    const maxX = Math.max(...points.map((p) => p.x))
    const minY = Math.min(...points.map((p) => p.y))
    const maxY = Math.max(...points.map((p) => p.y))
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2

    let w = maxX - minX + PADDING * 2
    let h = maxY - minY + PADDING * 2
    // Lock to the container's 4:3 aspect ratio so nothing gets distorted or
    // letterboxed — grow the shorter dimension to match.
    if (w / h > VIEW_W / VIEW_H) {
      h = w * (VIEW_H / VIEW_W)
    } else {
      w = h * (VIEW_W / VIEW_H)
    }

    return `${cx - w / 2} ${cy - h / 2} ${w} ${h}`
  }, [visibleNodes])

  const isStuck =
    !outOfEnergy &&
    !canCheck &&
    !gameLocked &&
    path.length > 0 &&
    !content.nodes.some((n) => isTappable(n.id))

  const statusText = gameLocked
    ? wrongAttempts >= MAX_WRONG_ATTEMPTS
      ? 'No attempts left — here\'s the correct path'
      : `Wrong path — ${MAX_WRONG_ATTEMPTS - wrongAttempts} attempt${MAX_WRONG_ATTEMPTS - wrongAttempts === 1 ? '' : 's'} remaining`
    : outOfEnergy
      ? 'Out of energy — reset and try again'
      : isStuck
        ? 'Dead end — reset and try again'
        : path.length === 0
          ? `Start at "${nodeById.get(content.startNodeId)?.label}"`
          : canCheck
            ? 'Path complete — check or submit'
            : 'Tap an adjacent node to continue'

  const attemptsLeft = MAX_WRONG_ATTEMPTS - wrongAttempts

  return (
    <GameShell
      title={content.prompt || 'Explore the fog and trace the correct path'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={canSubmit}
      secondaryAction={{ label: 'Check', onClick: handleCheck, disabled: !canCheck }}
      engine="path-connect"
    >
      <GameHeader
        progress={
          content.correctPath.length
            ? Math.min(1, path.length / content.correctPath.length)
            : 0
        }
        stats={[
          { label: 'energy', value: `${energyLeft}/${energyBudget}` },
          ...(!gameLocked
            ? [{ label: 'attempts', value: `${attemptsLeft}/${MAX_WRONG_ATTEMPTS}` }]
            : []),
        ]}
      />

      <div
        className={`relative aspect-[4/3] w-full rounded-lg border transition-colors duration-200 ${
          fizzle ? 'border-neon-magenta/70 bg-neon-magenta/5' : 'border-wood-border/30 bg-black/10'
        } ${energyLeft <= 2 && !outOfEnergy ? 'ring-1 ring-neon-magenta/40' : ''}`}
      >
        <svg viewBox={viewBox} className="h-full w-full" role="img">
          {visibleEdges.map((edge, i) => {
            const from = nodeById.get(edge.from)
            const to = nodeById.get(edge.to)
            if (!from || !to) return null
            const traversed = isEdgeTraversed(edge.from, edge.to)
            const revealed = gameLocked && isEdgeRevealed(edge.from, edge.to)
            return (
              <line
                key={i}
                x1={from.x * 100}
                y1={from.y * 75}
                x2={to.x * 100}
                y2={to.y * 75}
                strokeWidth={traversed || revealed ? 1 : 0.5}
                className={
                  revealed
                    ? 'stroke-success transition-all duration-500'
                    : traversed
                      ? 'stroke-neon-cyan transition-all duration-300'
                      : 'stroke-wood-border/40 transition-all duration-300'
                }
              />
            )
          })}
          {visibleNodes.map((node) => {
            const visited = path.includes(node.id)
            const revealed = gameLocked && revealedNodeIds.has(node.id)
            const tappable = isTappable(node.id)
            const isStart = node.id === content.startNodeId
            const isEnd = node.id === content.endNodeId
            return (
              <g
                key={node.id}
                transform={`translate(${node.x * 100}, ${node.y * 75})`}
                onClick={() => handleNodeTap(node.id)}
                className={`transition-opacity duration-300 ${tappable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <circle
                  r={4}
                  className={
                    revealed
                      ? 'fill-success/60 stroke-success transition-all duration-500'
                      : visited
                        ? 'fill-neon-cyan stroke-neon-cyan'
                        : tappable
                          ? 'fill-black/40 stroke-neon-violet animate-pulse'
                          : 'fill-black/30 stroke-wood-border/50'
                  }
                  strokeWidth={isStart || isEnd ? 1.2 : 0.8}
                />
                <text textAnchor="middle" className="fill-cream text-[2px] font-medium">
                  {wrapLabel(node.label).map((line, i, lines) => (
                    <tspan key={i} x={0} y={7 + i * 2.2 - (lines.length - 1) * 1.1}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Wrong-answer overlay */}
        {showWrongOverlay && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-lg bg-black/70 animate-[shake_0.4s_ease-in-out]">
            <div className="text-center">
              <p className="text-lg font-bold text-red-400">
                {gameLocked ? 'Out of Attempts!' : 'Wrong Path!'}
              </p>
              <p className="mt-2 text-sm text-cream/80">
                {gameLocked
                  ? 'The correct path is shown in green.'
                  : `${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining`}
              </p>
              {!gameLocked && (
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="mt-4 rounded-lg border border-wood-border/50 bg-black/30 px-4 py-2 text-sm font-medium text-cream transition-colors hover:bg-black/50"
                >
                  Try Again
                </button>
              )}
              {gameLocked && (
                <button
                  type="button"
                  onClick={() => {
                    // Submit the player's last traced path — it's wrong by
                    // definition (that's why we hit gameLocked), so the server
                    // will score it 0. Never leak `content.correctPath` here.
                    onComplete({ path } satisfies PathConnectResult)
                  }}
                  className="mt-4 rounded-lg border border-success/50 bg-success/20 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/30"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-cream/85">{statusText}</p>
    </GameShell>
  )
}

export default PathConnect
