import { useMemo, useState } from 'react'
import type {
  PathConnect as PathConnectContent,
  PathConnectResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Path Connect — tap nodes in sequence to trace the correct path across an
 * SVG node graph (REAL). Tap the start node first; each following tap must
 * be along an edge incident to the current path's last node (client-side UX
 * gating only — the server re-derives truth from `correctPath`, never
 * trusting this validation). `correctPath` is NEVER revealed. This component
 * does NOT compute a score.
 */
export function PathConnect({ content, onComplete }: GameProps<PathConnectContent>) {
  const [path, setPath] = useState<string[]>([])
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

  const lastNodeId = path[path.length - 1]
  const canSubmit = lastNodeId === content.endNodeId

  const isTappable = (nodeId: string): boolean => {
    if (path.includes(nodeId)) return false
    if (path.length === 0) return nodeId === content.startNodeId
    return adjacency.get(lastNodeId)?.has(nodeId) ?? false
  }

  const handleNodeTap = (nodeId: string) => {
    if (!isTappable(nodeId)) return
    play(nodeId === content.endNodeId ? 'match-success' : 'button-click')
    setPath((prev) => [...prev, nodeId])
  }

  const handleReset = () => {
    setPath([])
  }

  const handleSubmit = () => {
    const result: PathConnectResult = { path }
    onComplete(result)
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

  return (
    <GameShell
      title={content.prompt ?? 'Tap nodes in sequence to trace the correct path'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={canSubmit}
      engine="path-connect"
    >
      <GameHeader
        progress={content.correctPath.length ? path.length / content.correctPath.length : 0}
      />

      <div className="relative aspect-[4/3] w-full rounded-lg border border-wood-border/30 bg-black/10">
        <svg viewBox="0 0 100 75" className="h-full w-full" role="img">
          {content.edges.map((edge, i) => {
            const from = nodeById.get(edge.from)
            const to = nodeById.get(edge.to)
            if (!from || !to) return null
            const traversed = isEdgeTraversed(edge.from, edge.to)
            return (
              <line
                key={i}
                x1={from.x * 100}
                y1={from.y * 75}
                x2={to.x * 100}
                y2={to.y * 75}
                strokeWidth={traversed ? 1 : 0.5}
                className={traversed ? 'stroke-neon-cyan' : 'stroke-wood-border/40'}
              />
            )
          })}
          {content.nodes.map((node) => {
            const visited = path.includes(node.id)
            const tappable = isTappable(node.id)
            const isStart = node.id === content.startNodeId
            const isEnd = node.id === content.endNodeId
            return (
              <g
                key={node.id}
                transform={`translate(${node.x * 100}, ${node.y * 75})`}
                onClick={() => handleNodeTap(node.id)}
                className={tappable ? 'cursor-pointer' : 'cursor-default'}
              >
                <circle
                  r={4}
                  className={
                    visited
                      ? 'fill-neon-cyan stroke-neon-cyan'
                      : tappable
                        ? 'fill-black/40 stroke-neon-violet'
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
      </div>

      <p className="mt-4 text-center text-xs text-cream/85">
        {path.length === 0
          ? `Start at "${nodeById.get(content.startNodeId)?.label}"`
          : canSubmit
            ? 'Path complete — submit or reset'
            : 'Tap an adjacent node to continue'}
      </p>
    </GameShell>
  )
}

export default PathConnect
