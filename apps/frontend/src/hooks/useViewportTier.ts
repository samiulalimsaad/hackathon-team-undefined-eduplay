import { useEffect, useState } from 'react'

export type ViewportTier = 'mobile' | 'tablet' | 'desktop'

function computeTier(): ViewportTier {
  if (typeof window === 'undefined') return 'desktop'
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop'
  if (window.matchMedia('(min-width: 640px)').matches) return 'tablet'
  return 'mobile'
}

/**
 * Viewport tier aligned with Tailwind's default `sm`/`lg` breakpoints, for
 * layout math that can't be expressed with pure CSS (dynamic column counts,
 * JS-computed pixel sizing). Mirrors the matchMedia + listener shape of
 * useReducedMotion so viewport-driven hooks stay consistent in this codebase.
 */
export function useViewportTier(): ViewportTier {
  const [tier, setTier] = useState<ViewportTier>(computeTier)

  useEffect(() => {
    const mqlTablet = window.matchMedia('(min-width: 640px)')
    const mqlDesktop = window.matchMedia('(min-width: 1024px)')
    const handler = () => setTier(computeTier())
    mqlTablet.addEventListener('change', handler)
    mqlDesktop.addEventListener('change', handler)
    return () => {
      mqlTablet.removeEventListener('change', handler)
      mqlDesktop.removeEventListener('change', handler)
    }
  }, [])

  return tier
}
