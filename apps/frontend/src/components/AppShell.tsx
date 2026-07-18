import { useEffect, useRef, useState } from 'react'
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useSession } from '../api/client'
import { useProfile } from '../api/useProfile'
import { usePreferences } from '../api/usePreferences'
import { pageTransition, panelUnlock } from '../lib/motion/variants'
import { cn } from './ui-game/cn'
import {
  CurrencyPill,
  GameButton,
  ScrollHint,
  XPBar,
} from './ui-game'

/**
 * Authenticated app chrome ("Game HUD"): brand + nav + XP bar + gem counter +
 * avatar-style profile chip on the right (Sign out now lives at the bottom
 * of the /profile page). The global AnimatedBackground is mounted in the
 * root route, so it doesn't need to render here.
 */
export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: session } = useSession()
  const { data: profile } = useProfile()
  const { data: prefs, isLoading: prefsLoading } = usePreferences()
  const isGuest = session?.user?.isAnonymous === true
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const prevPathname = useRef(location.pathname)
  useEffect(() => {
    setMobileNavOpen(false)
    if (import.meta.env.DEV && prevPathname.current.startsWith('/play/') && prevPathname.current !== location.pathname) {
      // Outlet is keyed on pathname (AnimatePresence below), so any pathname
      // change here unmounts/remounts PlayFlow. Diagnostic only — see
      // gameStore.startedFor for the fix to the "game restarts mid-play" bug.
      console.debug('[AppShell] pathname changed away from a play route', {
        from: prevPathname.current,
        to: location.pathname,
      })
    }
    prevPathname.current = location.pathname
  }, [location.pathname])

  useEffect(() => {
    if (!mobileNavOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [mobileNavOpen])

  const level = profile?.user.level
  const xp = profile?.user.xp

  // Gate the app behind onboarding: until preferences are saved, force the
  // onboarding route (but never redirect away from onboarding itself).
  const onOnboarding = location.pathname === '/onboarding'
  if (!prefsLoading && prefs && !prefs.onboarded && !onOnboarding) {
    if (import.meta.env.DEV && location.pathname.startsWith('/play/')) {
      // Diagnostic only — see gameStore.startedFor for the fix to the "game
      // restarts mid-play" bug. A stale/false `prefs.onboarded` mid-game would
      // bounce away from the play route here and remount PlayFlow on return.
      console.debug('[AppShell] onboarding redirect fired mid-play', { from: location.pathname })
    }
    return <Navigate to="/onboarding" replace />
  }

  const navBase =
    'rounded-full border-2 border-transparent px-3 py-1.5 font-display text-sm font-bold tracking-wide transition-all text-cream/85 hover:text-cream hover:border-wood-border/50'
  const navActive =
    'border-wood-border bg-gradient-to-b from-wood-light to-wood text-cream shadow-[inset_0_1px_0_rgb(255,255,255/0.3),0_2px_0_0_rgb(var(--wood-border))]'

  const onTopicHome = location.pathname === '/'

  const displayName = profile?.user.name?.trim() || 'Adventurer'
  const avatarInitial = (profile?.user.name?.trim()?.[0] ?? 'A').toUpperCase()

  return (
    <div className="flex h-dvh flex-col overflow-hidden text-foreground">
      <header className="sticky top-0 z-30 border-b-4 border-wood-border bg-gradient-to-b from-wood-dark to-wood shadow-[0_3px_8px_rgb(0,0,0/0.25)]">
        <div className="relative mx-auto flex w-full max-w-5xl items-center gap-4 px-6 py-4">
          <Link
            to="/"
            className="font-display text-2xl font-black tracking-wider text-foreground"
          >
            <span className="bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-transparent [-webkit-text-stroke:2px_rgb(var(--wood-border))]">
              EduPlay
            </span>
          </Link>

          {/* Desktop/tablet chrome (>= md): unchanged from before the responsive pass */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={navBase}
              activeProps={{ className: navActive }}
            >
              Topics
            </Link>
            <Link
              to="/leaderboard"
              className={navBase}
              activeProps={{ className: navActive }}
            >
              Leaderboard
            </Link>
          </nav>
          <div className="ml-auto hidden items-center gap-3 md:flex">
            {profile && (
              <>
                <XPBar xp={xp ?? 0} level={level ?? 1} compact />
                <CurrencyPill xp={xp ?? 0} />
              </>
            )}
            {isGuest ? (
              <GameButton
                variant="secondary"
                onClick={() => navigate({ to: '/login' })}
              >
                Sign up to save progress
              </GameButton>
            ) : (
              profile && (
                <Link
                  to="/profile"
                  aria-label={`Open profile for ${displayName}`}
                  title={displayName}
                  className="group flex items-center gap-2 rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood pl-1 pr-3 py-1 shadow-[inset_0_1px_0_rgb(255,255,255/0.3),0_2px_0_0_rgb(var(--wood-border))] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-wood-dark"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-gold to-glow-gold font-display text-base font-black text-wood-dark shadow-[inset_0_1px_0_rgb(255,255,255/0.45),0_0_8px_rgb(var(--glow-gold)/0.45)] ring-1 ring-wood-border"
                  >
                    {avatarInitial}
                  </span>
                  <span className="hidden flex-col text-right leading-tight sm:flex">
                    <span className="font-display text-xs font-bold text-cream">
                      {displayName}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-cream/70">
                      Lv {level ?? 1} · Profile
                    </span>
                  </span>
                </Link>
              )
            )}
          </div>

          {/* Mobile chrome (< md): avatar + hamburger only, rest lives in the drawer */}
          <div className="ml-auto flex items-center gap-2 md:hidden">
            {profile && !isGuest && (
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-gold to-glow-gold font-display text-base font-black text-wood-dark shadow-[inset_0_1px_0_rgb(255,255,255/0.45),0_0_8px_rgb(var(--glow-gold)/0.45)] ring-1 ring-wood-border"
              >
                {avatarInitial}
              </span>
            )}
            <button
              type="button"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="flex h-9 w-9 flex-col items-center justify-center gap-1 rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood shadow-[inset_0_1px_0_rgb(255,255,255/0.3),0_2px_0_0_rgb(var(--wood-border))]"
            >
              <span className="h-0.5 w-4 rounded bg-cream" />
              <span className="h-0.5 w-4 rounded bg-cream" />
              <span className="h-0.5 w-4 rounded bg-cream" />
            </button>
          </div>

          <AnimatePresence>
            {mobileNavOpen && (
              <>
                <motion.div
                  key="mobile-nav-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 bg-black/60 md:hidden"
                  onClick={() => setMobileNavOpen(false)}
                />
                <motion.div
                  key="mobile-nav-drawer"
                  id="mobile-nav-drawer"
                  variants={panelUnlock}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute inset-x-0 top-full z-50 border-b-4 border-wood-border bg-gradient-to-b from-wood-dark to-wood p-4 shadow-[0_3px_8px_rgb(0,0,0/0.25)] md:hidden"
                >
                  <nav className="flex flex-col gap-1">
                    <Link
                      to="/"
                      activeOptions={{ exact: true }}
                      className={cn(navBase, 'text-center')}
                      activeProps={{ className: cn(navActive, 'text-center') }}
                    >
                      Topics
                    </Link>
                    <Link
                      to="/leaderboard"
                      className={cn(navBase, 'text-center')}
                      activeProps={{ className: cn(navActive, 'text-center') }}
                    >
                      Leaderboard
                    </Link>
                  </nav>
                  {profile && (
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <XPBar xp={xp ?? 0} level={level ?? 1} />
                      <CurrencyPill xp={xp ?? 0} />
                    </div>
                  )}
                  <div className="mt-4">
                    {isGuest ? (
                      <GameButton
                        variant="secondary"
                        className="w-full"
                        onClick={() => navigate({ to: '/login' })}
                      >
                        Sign up to save progress
                      </GameButton>
                    ) : (
                      profile && (
                        <Link
                          to="/profile"
                          className="flex items-center justify-center gap-2 rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood px-3 py-2 font-display text-sm font-bold text-cream"
                        >
                          {displayName} · Lv {level ?? 1} · Profile
                        </Link>
                      )
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main
        className={cn(
          'hide-scrollbar mx-auto flex w-full flex-1 flex-col',
          onTopicHome
            ? 'max-w-none overflow-hidden px-0'
            : 'max-w-5xl overflow-y-auto px-6',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            variants={pageTransition}
            initial="initial"
            animate="animate"
            exit="exit"
            className={cn('flex min-h-0 flex-1 flex-col', onTopicHome && 'overflow-hidden')}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <ScrollHint />
    </div>
  )
}

export default AppShell
