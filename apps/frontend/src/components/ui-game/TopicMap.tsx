import { 
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEventHandler,
  type WheelEventHandler,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { panelUnlock } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useViewportTier, type ViewportTier } from '../../hooks/useViewportTier'

import mapCardBg from '../../assets/image/map-card-bg.webp'
import { type TreeNode } from './Tree'
import { cn } from './cn'
import WoodFrameButton from './WoodFrameButton'

export interface TopicMapNode {
  id: string
  label: string
  icon: string
  locked: boolean
  completed: boolean
  progress: number
  subtopics: TreeNode[]
}

interface TopicMapProps {
  topics: TopicMapNode[]
  onLeafSelect: (node: TreeNode) => void
  onExpandedChange?: (expanded: boolean) => void
}

const TOPIC_COLUMN_BY_TIER: Record<ViewportTier, number> = {
  mobile: 128,
  tablet: 152,
  desktop: 176,
}
const TOPIC_MAP_HEIGHT = 100
const TOPIC_LANES = [28, 64, 38, 72]
const MIN_TOPIC_COLUMNS_BY_TIER: Record<ViewportTier, number> = {
  mobile: 2,
  tablet: 3,
  desktop: 4,
}

const DETAIL_COLUMN_BY_TIER: Record<ViewportTier, number> = {
  mobile: 260,
  tablet: 300,
  desktop: 340,
}
const DETAIL_MAP_HEIGHT = 112
const DETAIL_LANES = [42, 58, 46, 62]
const MIN_DETAIL_COLUMNS_BY_TIER: Record<ViewportTier, number> = {
  mobile: 1,
  tablet: 2,
  desktop: 3,
}
const NODE_SIZE_CLASS_BY_TIER: Record<ViewportTier, string> = {
  mobile: 'h-16 w-16',
  tablet: 'h-20 w-20',
  desktop: 'h-24 w-24',
}
const LABEL_WIDTH_CLASS_BY_TIER: Record<ViewportTier, string> = {
  mobile: 'w-24',
  tablet: 'w-32',
  desktop: 'w-36',
}
const PLAQUE_WIDTH_CLASS_BY_TIER: Record<ViewportTier, string> = {
  mobile: 'w-[13rem]',
  tablet: 'w-[15rem]',
  desktop: 'w-[17rem]',
}
const TOPIC_SCENE_HEIGHT = 'clamp(18rem, 45vh, 22.5rem)'
const DETAIL_SCENE_HEIGHT = 'clamp(22rem, 56vh, 29rem)'
const TOPIC_PANEL_MIN_HEIGHT = `calc(${TOPIC_SCENE_HEIGHT} + 4rem)`
const DETAIL_PANEL_MIN_HEIGHT = `calc(${DETAIL_SCENE_HEIGHT} + 4.75rem)`

const contentStartInset = 'max(1.5rem, calc((100vw - 64rem) / 2 + 1.5rem))'

const fadeMaskStyle: CSSProperties = {
  WebkitMaskImage:
    'linear-gradient(to right, transparent 0, black 5rem, black calc(100% - 5rem), transparent 100%)',
  maskImage:
    'linear-gradient(to right, transparent 0, black 5rem, black calc(100% - 5rem), transparent 100%)',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskSize: '100% 100%',
  maskSize: '100% 100%',
}

const hiddenScrollbarStyle: CSSProperties = {
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
}

function connectorPath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const delta = to.x - from.x
  const handle = Math.max(delta * 0.38, 18)
  return `M ${from.x} ${from.y} C ${from.x + handle} ${from.y - 10}, ${to.x - handle} ${to.y + 10}, ${to.x} ${to.y}`
}

function getTrackStroke(locked: boolean, completed: boolean) {
  if (completed) return 'rgb(var(--gold))'
  if (locked) return 'rgb(var(--cream) / 0.16)'
  return 'rgb(var(--neon-cyan) / 0.65)'
}

function useHorizontalScroller<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    scrollLeft: number
    active: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)
  const [dragging, setDragging] = useState(false)

  const onWheel = useCallback<WheelEventHandler<T>>((event) => {
    const el = ref.current
    if (!el) return
    const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    if (delta === 0) return
    event.preventDefault()
    el.scrollLeft += delta
  }, [])

  const onPointerDown = useCallback<PointerEventHandler<T>>((event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const el = ref.current
    if (!el) return
    suppressClickRef.current = false
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: el.scrollLeft,
      active: false,
    }
  }, [])

  const onPointerMove = useCallback<PointerEventHandler<T>>((event) => {
    const el = ref.current
    const drag = dragRef.current
    if (!el || !drag || drag.pointerId !== event.pointerId) return
    const deltaX = event.clientX - drag.startX
    if (!drag.active) {
      if (Math.abs(deltaX) <= 6) return
      drag.active = true
      suppressClickRef.current = true
      setDragging(true)
      el.setPointerCapture(event.pointerId)
    }
    el.scrollLeft = drag.scrollLeft - deltaX
  }, [])

  const finishDrag = useCallback((pointerId: number) => {
    const el = ref.current
    const drag = dragRef.current
    if (el?.hasPointerCapture(pointerId)) {
      el.releasePointerCapture(pointerId)
    }
    dragRef.current = null
    if (drag?.active) setDragging(false)
  }, [])

  const onPointerUp = useCallback<PointerEventHandler<T>>((event) => {
    finishDrag(event.pointerId)
  }, [finishDrag])

  const onPointerCancel = useCallback<PointerEventHandler<T>>((event) => {
    finishDrag(event.pointerId)
  }, [finishDrag])

  const consumeClick = useCallback(() => {
    if (!suppressClickRef.current) return false
    suppressClickRef.current = false
    return true
  }, [])

  return {
    viewportRef: ref,
    dragging,
    consumeClick,
    scrollBind: {
      onWheel,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
  }
}

interface DetailMissionPlaqueProps {
  node: TreeNode
  index: number
}


function DetailMissionPlaque({ node, index }: DetailMissionPlaqueProps) {
  const ctaLabel = node.locked
    ? 'Finish prior mission'
    : node.completed
      ? 'Replay challenge'
      : 'Launch challenge'
  const lockedTone = node.locked

  return (
    <div className="relative w-full aspect-[4/3] overflow-visible">
      <img
        src={mapCardBg}
        alt=""
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_20px_28px_rgb(var(--wood-border)_/_0.34)] transition-opacity',
          lockedTone ? 'opacity-40 saturate-[0.8]' : 'opacity-100',
        )}
      />

      <div
        className={cn(
          'pointer-events-none absolute inset-x-[2.25rem] inset-y-[1.95rem] flex flex-col pb-6 transition-opacity',
          lockedTone ? 'opacity-90' : 'opacity-100',
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <span
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] text-2xl shadow-[inset_0_1px_0_rgb(var(--cream)_/_0.12)]',
              lockedTone ? 'bg-white/18 text-white' : 'bg-cream/12',
            )}
          >
            {node.locked ? '🔒' : node.completed ? '✓' : '🎮'}
          </span>
          <span
            className={cn(
              'rounded-full relative top-5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] shadow-[inset_0_1px_0_rgb(var(--cream)_/_0.12)]',
              node.locked
                ? 'bg-white/18 text-white'
                : node.completed
                  ? 'bg-gold/15 text-gold'
                  : 'bg-cream/10 text-cream/80',
            )}
          >
            {node.locked ? 'Locked' : node.completed ? 'Cleared' : 'Play'}
          </span>
        </div>

        <p
          className={cn(
            'text-[10px] font-semibold uppercase tracking-[0.3em]',
            lockedTone ? 'text-white/80' : 'text-cream/50',
          )}
        >
          Mission {String(index + 1).padStart(2, '0')}
        </p>
        <h4
          className={cn(
            'mt-2.5 line-clamp-2 font-display text-base font-bold leading-snug',
            lockedTone ? 'text-white' : 'text-cream',
          )}
        >
          {node.label}
        </h4>

        {!!node.tags?.length && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {node.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide shadow-[inset_0_1px_0_rgb(var(--cream)_/_0.12)]',
                  lockedTone ? 'bg-white/14 text-white/82' : 'bg-cream/10 text-cream/65',
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {node.meta ? (
          <p
            className={cn(
              'mt-4 line-clamp-2 text-xs leading-relaxed',
              lockedTone ? 'text-white/88' : 'text-cream/72',
            )}
          >
            {node.meta}
          </p>
        ) : (
          <div className="mt-4 h-10" />
        )}
      </div>

      <p
        className={cn(
          'pointer-events-none absolute inset-x-0 -bottom-6 text-center text-xs font-semibold uppercase tracking-[0.24em]',
          node.locked ? 'text-white/76' : node.completed ? 'text-gold/90' : 'text-cream/82',
        )}
      >
        {ctaLabel}
      </p>
    </div>
  )
}

/** Jungle level-map: topics as a zig-zag trail of node markers, tap to reveal subtopics. */
export function TopicMap({ topics, onLeafSelect, onExpandedChange }: TopicMapProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const viewportTier = useViewportTier()
  const { play } = useSoundEffects()
  const TOPIC_COLUMN = TOPIC_COLUMN_BY_TIER[viewportTier]
  const MIN_TOPIC_COLUMNS = MIN_TOPIC_COLUMNS_BY_TIER[viewportTier]
  const DETAIL_COLUMN = DETAIL_COLUMN_BY_TIER[viewportTier]
  const MIN_DETAIL_COLUMNS = MIN_DETAIL_COLUMNS_BY_TIER[viewportTier]
  const nodeSizeClass = NODE_SIZE_CLASS_BY_TIER[viewportTier]
  const labelWidthClass = LABEL_WIDTH_CLASS_BY_TIER[viewportTier]
  const plaqueWidthClass = PLAQUE_WIDTH_CLASS_BY_TIER[viewportTier]
  const {
    viewportRef: topicViewportRef,
    dragging: topicDragging,
    consumeClick: consumeTopicClick,
    scrollBind: topicScrollBind,
  } = useHorizontalScroller<HTMLDivElement>()
  const {
    viewportRef: detailViewportRef,
    dragging: detailDragging,
    consumeClick: consumeDetailClick,
    scrollBind: detailScrollBind,
  } = useHorizontalScroller<HTMLDivElement>()

  const points = topics.map((_, i) => ({
    x: i * TOPIC_COLUMN + TOPIC_COLUMN / 2,
    y: TOPIC_LANES[i % TOPIC_LANES.length],
  }))

  const expandedTopic = topics.find((t) => t.id === expandedId)
  const mapWidth = Math.max(topics.length, MIN_TOPIC_COLUMNS) * TOPIC_COLUMN
  const mapWidthRem = mapWidth / 16
  const progressPercent = expandedTopic ? Math.round(expandedTopic.progress * 100) : 0
  const detailPoints = expandedTopic?.subtopics.map((_, i) => ({
    x: i * DETAIL_COLUMN + DETAIL_COLUMN / 2,
    y: DETAIL_LANES[i % DETAIL_LANES.length],
  })) ?? []
  const detailWidth = Math.max(detailPoints.length, MIN_DETAIL_COLUMNS) * DETAIL_COLUMN
  const detailWidthRem = detailWidth / 16

  useEffect(() => {
    onExpandedChange?.(!!expandedTopic)
  }, [expandedTopic, onExpandedChange])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-visible">
      <AnimatePresence mode="wait">
        {!expandedTopic ? (
          <motion.div
            key="topic-trail"
            variants={panelUnlock}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden py-1"
            style={{ minHeight: TOPIC_PANEL_MIN_HEIGHT }}
          >
            <div className="mx-auto mb-3 flex w-full max-w-5xl items-center justify-between gap-3 px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-gold/80">
                  Quest Trail
                </p>
                <p className="text-sm text-cream/70">
                  Pick a topic card, then open its mission map.
                </p>
              </div>
           
            </div>

            <div className="relative" style={{ height: TOPIC_SCENE_HEIGHT }}>
              <div
                ref={topicViewportRef}
                {...topicScrollBind}
                className={cn(
                  'hide-scrollbar h-full w-full overflow-x-auto overflow-y-hidden pb-1 select-none',
                  topicDragging ? 'cursor-grabbing' : 'cursor-grab',
                )}
                style={{
                  ...hiddenScrollbarStyle,
                  ...fadeMaskStyle,
                  paddingLeft: contentStartInset,
                  paddingRight: contentStartInset,
                }}
              >
                <div
                  className="relative"
                  style={{ width: `${mapWidthRem}rem`, minWidth: '100%', height: TOPIC_SCENE_HEIGHT }}
                >
                  <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-wood-border/25 to-transparent" />
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox={`0 0 ${mapWidth} ${TOPIC_MAP_HEIGHT}`}
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    {points.slice(1).map((point, i) => {
                      const prev = points[i]
                      const nextTopic = topics[i + 1]
                      return (
                        <motion.path
                          key={nextTopic.id}
                          d={connectorPath(prev, point)}
                          fill="none"
                          stroke={getTrackStroke(nextTopic.locked, nextTopic.completed)}
                          strokeWidth={2.3}
                          strokeDasharray="6 6"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                          animate={
                            reducedMotion || nextTopic.locked
                              ? undefined
                              : { strokeDashoffset: [0, -24] }
                          }
                          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                        />
                      )
                    })}
                  </svg>

                  {topics.map((topic, i) => {
                    const point = points[i]
                    const left = `${(point.x / mapWidth) * 100}%`
                    const top = `${point.y}%`
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        aria-expanded={false}
                        disabled={topic.locked}
                        onClick={() => {
                          if (topic.locked || consumeTopicClick()) return
                          play('button-click')
                          setExpandedId(topic.id)
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left, top }}
                      >
                        <motion.span
                          className={cn(
                            'relative flex items-center justify-center rounded-full border-4 text-4xl',
                            nodeSizeClass,
                            topic.locked
                              ? 'cursor-not-allowed border-wood-border/35 bg-black/25 opacity-45'
                              : topic.completed
                                ? 'border-gold bg-gradient-to-br from-gold/35 via-gold/15 to-transparent shadow-glow-gold'
                                : 'border-neon-cyan bg-gradient-to-br from-neon-cyan/35 via-neon-cyan/10 to-transparent',
                          )}
                          animate={
                            !topic.locked && !topic.completed && !reducedMotion
                              ? {
                                  boxShadow: [
                                    '0 0 0px rgb(var(--neon-cyan) / 0)',
                                    '0 0 20px rgb(var(--neon-cyan) / 0.7)',
                                    '0 0 0px rgb(var(--neon-cyan) / 0)',
                                  ],
                                  scale: [1, 1.02, 1],
                                }
                              : undefined
                          }
                          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                        >
                          <span className="absolute inset-2 rounded-full border border-white/10" />
                          {topic.locked ? '🔒' : topic.completed ? '✓' : topic.icon}
                        </motion.span>

                        <div
                          className={cn(
                            'absolute left-1/2 -translate-x-1/2 px-2 py-1 text-center',
                            labelWidthClass,
                            point.y < 50 ? 'top-[105%]' : 'bottom-[105%]',
                          )}
                        >
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-cream/45">
                            Topic {i + 1}
                          </span>
                          <span className="mt-1 block font-display text-sm font-bold text-cream/90">
                            {topic.label}
                          </span>
                          <span className="mt-1 block text-[11px] text-cream/55">
                            {Math.round(topic.progress * 100)}% cleared
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={expandedTopic.id}
            variants={panelUnlock}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
            style={{ minHeight: DETAIL_PANEL_MIN_HEIGHT }}
          >
            <div className="absolute inset-x-0 top-2 z-10">
              <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-6">
                <div className="flex items-center gap-2">
                  <WoodFrameButton
                    label="Back"
                    onClick={() => {
                      play('button-click')
                      setExpandedId(null)
                    }}
                  />
                  <div className="rounded-full border border-cream/10 bg-cream/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-cream/80 backdrop-blur-sm">
                    {expandedTopic.icon} {expandedTopic.label}
                  </div>
                </div>
                <div className="rounded-full border border-cream/10 bg-cream/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/70 backdrop-blur-sm">
                  {progressPercent}% Clear
                </div>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col pt-14 pb-6">
              <div className="relative" style={{ height: DETAIL_SCENE_HEIGHT }}>
                <div
                  ref={detailViewportRef}
                  {...detailScrollBind}
                  className={cn(
                    'hide-scrollbar h-full w-full overflow-x-auto overflow-y-hidden select-none',
                    detailDragging ? 'cursor-grabbing' : 'cursor-grab',
                  )}
                  style={{
                    ...hiddenScrollbarStyle,
                    ...fadeMaskStyle,
                    paddingLeft: contentStartInset,
                    paddingRight: contentStartInset,
                  }}
                >
                  <div
                    className="relative"
                    style={{
                      width: `${detailWidthRem}rem`,
                      minWidth: '100%',
                      height: `max(100%, ${DETAIL_SCENE_HEIGHT})`,
                    }}
                  >
                    <svg
                      className="absolute inset-0 h-full w-full"
                      viewBox={`0 0 ${detailWidth} ${DETAIL_MAP_HEIGHT}`}
                      preserveAspectRatio="none"
                      aria-hidden
                    >
                      {detailPoints.slice(1).map((point, i) => {
                        const prev = detailPoints[i]
                        const node = expandedTopic.subtopics[i + 1]
                        return (
                          <motion.path
                            key={node.id}
                            d={connectorPath(prev, point)}
                            fill="none"
                            stroke={getTrackStroke(!!node.locked, !!node.completed)}
                            strokeWidth={2.2}
                            strokeDasharray="6 7"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                            animate={
                              reducedMotion || node.locked
                                ? undefined
                                : { strokeDashoffset: [0, -22] }
                            }
                            transition={{ duration: 1.7, repeat: Infinity, ease: 'linear' }}
                          />
                        )
                      })}
                    </svg>

                    {expandedTopic.subtopics.map((node, i) => {
                      const point = detailPoints[i]
                      const left = `${(point.x / detailWidth) * 100}%`
                      const top = `${point.y}%`
                      return (
                        <button
                          key={node.id}
                          type="button"
                          disabled={node.locked}
                          onClick={() => {
                            if (node.locked || consumeDetailClick()) return
                            play('button-click')
                            onLeafSelect(node)
                          }}
                          className={cn(
                            'absolute -translate-x-1/2 -translate-y-1/2 text-left',
                            plaqueWidthClass,
                          )}
                          style={{ left, top }}
                        >
                          <motion.div
                            whileHover={node.locked ? undefined : { y: -3, scale: 1.015 }}
                            whileTap={node.locked ? undefined : { scale: 0.98 }}
                            className="transition-transform"
                          >
                            <DetailMissionPlaque node={node} index={i} />
                          </motion.div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
