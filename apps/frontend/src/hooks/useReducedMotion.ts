import { useEffect, useState } from 'react'
import { useClientPrefsStore } from '../store/clientPrefsStore'

function osPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Whether motion should be reduced. The manual Settings override (when set)
 * always wins over the OS `prefers-reduced-motion` media query — this is the
 * single source of truth other components/providers should read instead of
 * re-implementing the precedence themselves.
 */
export function useReducedMotion(): boolean {
  const override = useClientPrefsStore((s) => s.reducedMotionOverride)
  const [osReduced, setOsReduced] = useState(osPrefersReducedMotion)

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e: MediaQueryListEvent) => setOsReduced(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [])

  return override ?? osReduced
}
