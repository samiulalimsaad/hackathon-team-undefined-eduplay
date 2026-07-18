import { useMemo, useState } from 'react'
import type {
  MazeExplorer as MazeExplorerContent,
  MazeExplorerResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

const key = (x: number, y: number) => `${x},${y}`

/**
 * Maze Explorer — click adjacent cells to walk a grid maze from start to
 * end, picking up optional collectibles and avoiding traps. Renders its own
 * CSS-grid board (not SceneCanvas — a discrete grid, not a continuous scene).
 * This component never computes a score — the server re-derives correctness
 * from the submitted path against the frozen `grid`/`end`/`moveLimit`.
 *
 * The maze's CELLS carry the topic payload (`cellLabels`): every non-wall cell
 * is labeled with a short step/region/component of the concept being taught,
 * so walking the path is walking the concept itself. Walls carry an empty
 * label. The shell is content-agnostic — the AI generates a different
 * labeled maze for every (subtopic, play) pair.
 */
export function MazeExplorer({ content, onComplete }: GameProps<MazeExplorerContent>) {
  const [path, setPath] = useState<{ x: number; y: number }[]>([content.start])
  const [collected, setCollected] = useState<string[]>([])
  const [trapped, setTrapped] = useState(false)
  const [fizzle, setFizzle] = useState(false)
  const { play } = useSoundEffects()

  const cols = content.grid[0]?.length ?? 0
  const collectibleKeys = useMemo(
    () => new Set((content.collectibles ?? []).map((c) => key(c.x, c.y))),
    [content.collectibles],
  )

  const movesUsed = path.length - 1
  const current = path[path.length - 1]
  const atEnd = current.x === content.end.x && current.y === content.end.y
  const overLimit = content.moveLimit !== undefined && movesUsed >= content.moveLimit
  const locked = trapped || (overLimit && !atEnd)
  const canSubmit =
    atEnd && !trapped && (content.moveLimit === undefined || movesUsed <= content.moveLimit)

  const cellType = (x: number, y: number) => content.grid[y]?.[x]
  const cellLabel = (x: number, y: number) => content.cellLabels?.[y]?.[x] ?? ''

  const isAdjacent = (x: number, y: number) =>
    (Math.abs(x - current.x) === 1 && y === current.y) ||
    (Math.abs(y - current.y) === 1 && x === current.x)

  const isWalkable = (x: number, y: number) => {
    const type = cellType(x, y)
    return type !== undefined && type !== 'wall'
  }

  const handleCellClick = (x: number, y: number) => {
    if (locked || canSubmit) return
    if (!isAdjacent(x, y) || !isWalkable(x, y)) {
      play('mismatch')
      setFizzle(true)
      setTimeout(() => setFizzle(false), 300)
      return
    }

    const nextPath = [...path, { x, y }]
    setPath(nextPath)

    if (cellType(x, y) === 'collectible') {
      const k = key(x, y)
      setCollected((prev) => (prev.includes(k) ? prev : [...prev, k]))
    }

    if (cellType(x, y) === 'trap') {
      play('terminal-error')
      setTrapped(true)
      return
    }

    if (x === content.end.x && y === content.end.y) {
      play('match-success')
      return
    }

    play('button-click')
  }

  const handleReset = () => {
    setPath([content.start])
    setCollected([])
    setTrapped(false)
    setFizzle(false)
  }

  const handleSubmit = () => {
    const result: MazeExplorerResult = {
      path,
      movesUsed,
      collectiblesGathered: collected,
    }
    onComplete(result)
  }

  const totalCollectibles = content.collectibles?.length ?? 0

  return (
    <GameShell
      title={content.prompt ?? 'Walk the maze from start to the exit'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={canSubmit}
      engine="maze-explorer"
    >
      <GameHeader
        stats={[
          {
            label: 'moves',
            value: content.moveLimit ? `${movesUsed}/${content.moveLimit}` : movesUsed,
          },
          ...(totalCollectibles
            ? [{ label: 'collectibles', value: `${collected.length}/${totalCollectibles}` }]
            : []),
        ]}
      />

      <div
        className={`grid gap-1 rounded-lg border p-2 transition-colors duration-200 ${
          fizzle ? 'border-neon-magenta/70 bg-neon-magenta/5' : 'border-wood-border/30 bg-black/10'
        }`}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {content.grid.map((row, y) =>
          row.map((type, x) => {
            const isStart = x === content.start.x && y === content.start.y
            const isEnd = x === content.end.x && y === content.end.y
            const isCurrent = x === current.x && y === current.y
            const visited = path.some((p) => p.x === x && p.y === y)
            const isCollected = collectibleKeys.has(key(x, y)) && collected.includes(key(x, y))
            const clickable = !locked && !canSubmit && isAdjacent(x, y) && type !== 'wall'
            const label = cellLabel(x, y)
            const ariaBits = [
              `Cell ${x},${y}`,
              type,
              label ? `label: ${label}` : null,
              isStart ? 'start' : null,
              isEnd ? 'end' : null,
              isCollected ? 'collectible gathered' : null,
            ]
              .filter(Boolean)
              .join(', ')

            return (
              <button
                key={key(x, y)}
                type="button"
                onClick={() => handleCellClick(x, y)}
                disabled={type === 'wall'}
                aria-label={ariaBits}
                title={label || undefined}
                className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-sm p-0.5 text-center font-semibold leading-tight transition-colors duration-150 ${
                  type === 'wall'
                    ? 'cursor-default bg-wood-border/60'
                    : isCurrent
                      ? 'bg-neon-cyan text-black ring-1 ring-neon-cyan'
                      : visited
                        ? 'bg-neon-cyan/30 text-cream'
                        : clickable
                          ? 'bg-black/30 text-cream/90 ring-1 ring-neon-violet animate-pulse'
                          : type === 'trap'
                            ? 'bg-red-900/40 text-cream/70'
                            : type === 'collectible' && !isCollected
                              ? 'bg-gold/30 text-cream/90'
                              : 'bg-black/20 text-cream/70'
                }`}
              >
                {type !== 'wall' && label && (
                  <span
                    className="block w-full break-words [overflow-wrap:anywhere] [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] text-[9px] sm:text-[10px]"
                  >
                    {label}
                  </span>
                )}
                {isStart && (
                  <span className="pointer-events-none absolute left-0.5 top-0.5 rounded bg-black/60 px-1 text-[8px] font-bold uppercase tracking-wider text-neon-cyan">
                    S
                  </span>
                )}
                {isEnd && (
                  <span className="pointer-events-none absolute right-0.5 top-0.5 rounded bg-black/60 px-1 text-[8px] font-bold uppercase tracking-wider text-neon-cyan">
                    E
                  </span>
                )}
                {isCollected && (
                  <span className="pointer-events-none absolute right-0.5 bottom-0.5 text-[10px] text-gold">
                    ★
                  </span>
                )}
              </button>
            )
          }),
        )}
      </div>

      {trapped && (
        <p className="mt-3 text-center text-xs text-red-400">
          You hit a trap! Reset to try again.
        </p>
      )}
      {locked && !trapped && (
        <p className="mt-3 text-center text-xs text-red-400">
          Out of moves — reset to try again.
        </p>
      )}
    </GameShell>
  )
}

export default MazeExplorer
