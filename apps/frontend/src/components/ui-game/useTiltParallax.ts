import type { RefObject } from 'react'
import { useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

function isFinePointer(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(pointer: fine)').matches
}

/**
 * Small pointer-driven tilt for panels — a cheap "3D depth" cue via CSS
 * transforms, no WebGL. Takes the target ref rather than creating/returning
 * one itself, so the ref stays its own variable in the caller instead of a
 * property read off this hook's return object.
 */
export function useTiltParallax(ref: RefObject<HTMLDivElement | null>, maxDegrees = 3) {
  const reduced = useReducedMotion()

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [maxDegrees, -maxDegrees]), {
    stiffness: 200,
    damping: 20,
  })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-maxDegrees, maxDegrees]), {
    stiffness: 200,
    damping: 20,
  })

  const enabled = !reduced && isFinePointer()

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!enabled || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  function onPointerLeave() {
    x.set(0)
    y.set(0)
  }

  return {
    style: enabled ? { rotateX, rotateY, transformPerspective: 800 } : undefined,
    onPointerMove,
    onPointerLeave,
  }
}
