import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Overflow (in px) below this is treated as "fits the viewport". Generous
 *  enough to swallow sub-pixel layout rounding, the `py-8` padding on the
 *  main, scrollbar-gutter reservation, and any small discrepancy between
 *  the measured scrollHeight and what the user actually sees on screen. */
const OVERFLOW_THRESHOLD_PX = 96
/** Coalesce bursts of resize/scroll/layout events so the hint doesn't
 *  flicker during page transitions or while data is streaming in. Long
 *  enough to outlast the AnimatePresence page transition (exit + enter). */
const DEBOUNCE_MS = 220

/**
 * Bouncing "more below" arrow pinned to the bottom center of the viewport.
 * Only renders when the target scroll container actually has more content
 * than fits and the user hasn't already reached the bottom. Hides
 * immediately as soon as either condition flips.
 *
 * Targets the first `<main>` element on the page (the AppShell viewport).
 * If the page has its own nested scroll container (e.g. TopicSelect), this
 * hint tracks the outer viewport, which is the intended UX for /profile,
 * /settings, /leaderboard, etc.
 */
export function ScrollHint() {
  const reduced = useReducedMotion()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const main = document.querySelector('main')
    if (!main) return

    let debounceId: ReturnType<typeof setTimeout> | null = null
    const pendingRef = { current: false }

    const check = () => {
      const overflow = main.scrollHeight - main.clientHeight
      const atBottom = main.scrollTop >= overflow - OVERFLOW_THRESHOLD_PX
      // Only show when there is genuinely more content than the viewport can
      // hold. A small overflow (sub-pixel, scrollbar gutter, padding) is
      // treated as "fits" so single-viewport pages (History, Growth) don't
      // get a false-positive hint.
      setShow(overflow > OVERFLOW_THRESHOLD_PX && !atBottom)
    }

    const scheduleCheck = () => {
      if (pendingRef.current) return
      pendingRef.current = true
      debounceId = setTimeout(() => {
        pendingRef.current = false
        check()
      }, DEBOUNCE_MS)
    }

    // Re-check whenever the route changes: the AnimatePresence + page
    // transition is the most common source of a brief false positive, so
    // we reschedule a check well after the enter animation has settled.
    let lastPath = window.location.pathname
    const routeCheckInterval = setInterval(() => {
      if (window.location.pathname !== lastPath) {
        lastPath = window.location.pathname
        setShow(false)
        scheduleCheck()
      }
    }, 100)

    // Initial run after the page transition has had time to settle.
    const initialId = setTimeout(check, 300)

    main.addEventListener('scroll', scheduleCheck, { passive: true })
    window.addEventListener('resize', scheduleCheck)
    const ro = new ResizeObserver(scheduleCheck)
    ro.observe(main)

    return () => {
      clearTimeout(initialId)
      if (debounceId) clearTimeout(debounceId)
      clearInterval(routeCheckInterval)
      main.removeEventListener('scroll', scheduleCheck)
      window.removeEventListener('resize', scheduleCheck)
      ro.disconnect()
    }
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="scroll-hint"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center"
          aria-hidden="true"
        >
          <motion.div
            animate={reduced ? undefined : { y: [0, 6, 0] }}
            transition={
              reduced
                ? undefined
                : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood text-cream shadow-[inset_0_1px_0_rgb(255,255,255/0.3),0_2px_8px_rgb(0,0,0/0.4),0_0_12px_rgb(var(--glow-gold)/0.35)]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path
                fillRule="evenodd"
                d="M10 3a.75.75 0 01.75.75v9.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 011.06-1.06l3.22 3.22V3.75A.75.75 0 0110 3z"
                clipRule="evenodd"
              />
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ScrollHint
