import { type ReactNode, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { staggerContainer, staggerItem } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { cn } from './cn'

export interface TreeNode {
  id: string
  label: string
  icon?: string
  /** Small chip tags rendered on leaf rows (e.g. game categories). */
  tags?: string[]
  /** Extra content rendered in the row (progress bar, score, etc). */
  meta?: ReactNode
  locked?: boolean
  completed?: boolean
  children?: TreeNode[]
}

interface TreeProps {
  nodes: TreeNode[]
  onLeafSelect: (node: TreeNode) => void
  /** Node ids that should render expanded by default. */
  defaultExpanded?: string[]
}

/** Generic nested Topic/Category → Subtopic/Engine selector, mission-card styled. */
export function Tree({ nodes, onLeafSelect, defaultExpanded }: TreeProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-3"
    >
      {nodes.map((node) => (
        <TreeBranch
          key={node.id}
          node={node}
          depth={0}
          onLeafSelect={onLeafSelect}
          defaultExpanded={defaultExpanded?.includes(node.id) ?? false}
        />
      ))}
    </motion.div>
  )
}

/** Shared mission-tile chrome: bordered tile, gold corner brackets + glow when active. */
function TileFrame({
  active,
  className,
  children,
}: {
  active: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'relative overflow-visible rounded-xl border-2 transition-colors',
        active
          ? 'border-primary bg-primary/20 shadow-glow'
          : 'border-wood-border/40 bg-black/10 opacity-80 hover:border-wood-border hover:bg-black/20 hover:opacity-100',
        className,
      )}
    >
      {active && (
        <>
          <span className="absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-gold" />
          <span className="absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-gold" />
          <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-gold" />
          <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-gold" />
        </>
      )}
      {children}
    </div>
  )
}

function TreeBranch({
  node,
  depth,
  onLeafSelect,
  defaultExpanded,
}: {
  node: TreeNode
  depth: number
  onLeafSelect: (node: TreeNode) => void
  defaultExpanded: boolean
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const hasChildren = !!node.children?.length

  if (!hasChildren) {
    return <TreeLeaf node={node} onSelect={() => onLeafSelect(node)} />
  }

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -2, scale: 1.01 }}
      className={depth > 0 ? 'pl-2' : undefined}
    >
      <TileFrame active={expanded}>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center gap-4 p-4 text-left"
        >
          {node.icon && (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-neon-violet/30 to-neon-violet/10 text-2xl">
              {node.icon}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold tracking-tight text-cream">
              {node.label}
            </h2>
            {node.meta && <div className="mt-1">{node.meta}</div>}
          </div>

          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            className="text-cream/50"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="border-t border-wood-border/40 px-3 pb-3 pt-2">
                <motion.ul
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="space-y-2"
                >
                  {node.children!.map((child) => (
                    <li key={child.id}>
                      {child.children?.length ? (
                        <TreeBranch
                          node={child}
                          depth={depth + 1}
                          onLeafSelect={onLeafSelect}
                          defaultExpanded={false}
                        />
                      ) : (
                        <TreeLeaf node={child} onSelect={() => onLeafSelect(child)} />
                      )}
                    </li>
                  ))}
                </motion.ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </TileFrame>
    </motion.div>
  )
}

function TreeLeaf({ node, onSelect }: { node: TreeNode; onSelect: () => void }) {
  const { play } = useSoundEffects()
  const { label, icon, tags, meta, locked, completed } = node

  return (
    <motion.button
      variants={staggerItem}
      type="button"
      disabled={locked}
      whileHover={locked ? undefined : { y: -4, scale: 1.02 }}
      whileTap={locked ? undefined : { scale: 0.97 }}
      onHoverStart={() => {
        if (locked) return
        if (window.matchMedia('(pointer: coarse)').matches) return
        play('tile-hover')
      }}
      onClick={() => {
        if (locked) return
        play('button-click')
        onSelect()
      }}
      className="block w-full text-left"
    >
      <TileFrame
        active={!!completed}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5',
          locked && 'cursor-not-allowed',
          !locked && !completed && 'hover:border-neon-cyan hover:shadow-glow',
        )}
      >
        {icon && <span className="shrink-0 text-lg">{icon}</span>}

        <div className="min-w-0 flex-1">
          <span
            className={cn(
              'text-sm font-medium',
              completed ? 'text-cream' : locked ? 'text-cream/40' : 'text-cream/85',
            )}
          >
            {label}
          </span>
          {!!tags?.length && (
            <div className="mt-1 flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] uppercase tracking-wide text-cream/60"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {meta}

        {locked && (
          <span className="text-cream/30" title="Complete the previous topic to unlock">
            🔒
          </span>
        )}
        {completed && !meta && <span className="text-gold">✓</span>}
        {!locked && !completed && !meta && (
          <span className="text-xs text-neon-cyan/60">Play →</span>
        )}
      </TileFrame>
    </motion.button>
  )
}
