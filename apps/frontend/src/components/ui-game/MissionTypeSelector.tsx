import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ENGINE_META, ENGINE_CATEGORIES, ENGINES, type Engine } from '@eduplay/schemas'
import { staggerContainer } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MissionTile } from './MissionTile'
import { WildcardTile } from './WildcardTile'
import { Tree, type TreeNode } from './Tree'
import { cn } from './cn'

export type GameTypeMode = 'category' | 'engine'

interface MissionTypeSelectorProps {
  mode: GameTypeMode
  onModeChange: (mode: GameTypeMode) => void
  categories: string[]
  selectedCategory: string
  onSelectCategory: (category: string) => void
  selectedEngine: string
  onSelectEngine: (engine: string) => void
  availableEngines?: string[]
}

/** Faction-style command deck: mode tab strip + tile grid, replacing the old pill toggle + chip/card grids. */
export function MissionTypeSelector({
  mode,
  onModeChange,
  categories,
  selectedCategory,
  onSelectCategory,
  selectedEngine,
  onSelectEngine,
  availableEngines,
}: MissionTypeSelectorProps) {
  const { play } = useSoundEffects()

  const activeEngines = useMemo(() => {
    // Only engines present in the API response are considered active. When the
    // API returns no shells (e.g. every GameShell has been disabled in the DB,
    // or the request failed) we return an empty list instead of falling back
    // to the full static registry — that fallback would re-show engines the
    // admin has explicitly turned off.
    if (!availableEngines || availableEngines.length === 0) return [] as Engine[]
    return (ENGINES as readonly Engine[]).filter((e) => availableEngines.includes(e))
  }, [availableEngines])

  const noEnginesAvailable = activeEngines.length === 0

  const categoryTreeNodes: TreeNode[] = useMemo(() => {
    return categories.map((category) => {
      const engines = activeEngines.filter((engineId) =>
        (ENGINE_CATEGORIES[engineId] as readonly string[]).includes(category),
      )
      return {
        id: `category:${category}`,
        label: category,
        icon: '⬡',
        completed: selectedCategory === category,
        children: [
          {
            id: `category-leaf:${category}:any`,
            label: 'Any (AI decides)',
            icon: '🎲',
          },
          ...engines.map((engineId) => ({
            // Selecting a specific engine here still just picks the category —
            // "By Engine" mode is where a concrete engine gets locked in.
            id: `category-leaf:${category}:${engineId}`,
            label: ENGINE_META[engineId].name,
            icon: ENGINE_META[engineId].icon,
            meta: (
              <p className="text-xs text-cream/60">{ENGINE_META[engineId].description}</p>
            ),
          })),
        ],
      }
    })
  }, [categories, selectedCategory, activeEngines])

  const handleCategoryLeafSelect = (node: TreeNode) => {
    const [, category] = node.id.split(':')
    onSelectCategory(category)
  }

  const switchMode = (next: GameTypeMode) => {
    if (next === mode) return
    play('toggle-switch')
    onModeChange(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cream/70">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        Mission Type
      </div>

      <div className="relative flex gap-1 rounded-full border border-wood-border/50 bg-black/10 p-1">
        {(['category', 'engine'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={cn(
              'relative flex-1 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors',
              mode === m ? 'text-primary-foreground' : 'text-cream/70 hover:text-cream',
            )}
          >
            {mode === m && (
              <motion.span
                layoutId="mode-indicator"
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              />
            )}
            <span className="relative">
              {m === 'category' ? 'By Category' : 'By Engine'}
            </span>
          </button>
        ))}
      </div>

      {mode === 'category' && (
        <div className="space-y-3">
          <WildcardTile
            compact
            selected={selectedCategory === 'any'}
            onSelect={() => onSelectCategory('any')}
          />
          {noEnginesAvailable ? (
            <EmptyEnginesNotice />
          ) : (
            <Tree nodes={categoryTreeNodes} onLeafSelect={handleCategoryLeafSelect} />
          )}
        </div>
      )}

      {mode === 'engine' && (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <WildcardTile
            selected={selectedEngine === 'any'}
            onSelect={() => onSelectEngine('any')}
          />
          {activeEngines.map((engineId) => {
            const meta = ENGINE_META[engineId]
            return (
              <MissionTile
                key={engineId}
                icon={meta.icon}
                name={meta.name}
                description={meta.description}
                selected={selectedEngine === engineId}
                onSelect={() => onSelectEngine(engineId)}
              />
            )
          })}
          {noEnginesAvailable && <EmptyEnginesNotice />}
        </motion.div>
      )}
    </div>
  )
}

/** Shown when no game shells are active in the DB — every engine has been
 *  disabled, so the user can't pick one. Keeps the layout from collapsing
 *  to just the wildcard "Any (AI decides)" tile. */
function EmptyEnginesNotice() {
  return (
    <p className="rounded-xl border border-wood-border/40 bg-black/20 px-4 py-6 text-center text-sm text-cream/70">
      No engines are available right now. Check back soon!
    </p>
  )
}
