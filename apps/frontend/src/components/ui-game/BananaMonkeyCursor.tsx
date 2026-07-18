import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import monkeyImg from '../../assets/image/monkey.png'
import bananaImg from '../../assets/image/banana-cursor.png'

const MONKEY_OFFSET_Y = 22

/** True if `el` or any ancestor up to <body> carries a Tailwind `cursor-*` class. */
function hasCursorClass(el: Element | null): boolean {
  let node: Element | null = el
  while (node && node !== document.body) {
    if (typeof node.className === 'string' && node.className.includes('cursor-')) {
      return true
    }
    node = node.parentElement
  }
  return false
}

/** Global banana cursor with a monkey that hangs below and chases it. */
export function BananaMonkeyCursor() {
  const reduced = useReducedMotion()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)

  const monkeyX = useSpring(x, { stiffness: 400, damping: 40 })
  const monkeyYRaw = useSpring(y, { stiffness: 400, damping: 40 })
  const monkeyY = useTransform(monkeyYRaw, (v) => v + MONKEY_OFFSET_Y)
  const opacity = useMotionValue(1)
  const dragLocked = useRef(false)

  const enabled =
    !reduced &&
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches

  useEffect(() => {
    if (!enabled) return
    document.body.classList.add('banana-cursor-active')

    // Position updates are cheap (just motion-value writes) and stay on
    // pointermove. Cursor-context checks used getComputedStyle before, which
    // forces the browser to flush pending style/layout — expensive enough on
    // a high-frequency handler to jank the main thread and occasionally eat
    // click events. A className substring walk needs no style flush, and
    // pointerover only fires when the hovered element actually changes.
    const handleMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    const handleOver = (e: PointerEvent) => {
      if (dragLocked.current) return
      const target = e.target instanceof Element ? e.target : null
      opacity.set(hasCursorClass(target) ? 0 : 1)
    }
    // A drag lift can move the grabbed element out from under the pointer
    // (transform lag / pointer capture), so per-move hit-testing can lose
    // track of it — lock hidden for the whole gesture instead.
    const handleDown = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null
      if (hasCursorClass(target)) {
        dragLocked.current = true
        opacity.set(0)
      }
    }
    const handleUp = (e: PointerEvent) => {
      if (!dragLocked.current) return
      dragLocked.current = false
      const target = e.target instanceof Element ? e.target : null
      opacity.set(hasCursorClass(target) ? 0 : 1)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerover', handleOver)
    window.addEventListener('pointerdown', handleDown)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      document.body.classList.remove('banana-cursor-active')
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerover', handleOver)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [enabled, x, y, opacity])

  if (!enabled) return null

  return (
    <>
      <motion.img
        src={monkeyImg}
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none fixed left-0 top-0 z-[100] h-8 w-8 -translate-x-1/2 -translate-y-1/2 select-none object-contain"
        style={{ x: monkeyX, y: monkeyY, opacity }}
      />
      <motion.img
        src={bananaImg}
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none fixed left-0 top-0 z-[101] h-6 w-6 -translate-x-1/2 -translate-y-1/2 select-none object-contain"
        style={{ x, y, opacity }}
      />
    </>
  )
}
