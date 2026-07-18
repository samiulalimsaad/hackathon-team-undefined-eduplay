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
import { pageTransition } from '../lib/motion/variants'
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

  const level = profile?.user.level
  const xp = profile?.user.xp

  // Gate the app behind onboarding: until preferences are saved, force the
  // onboarding route (but never redirect away from onboarding itself).
  const onOnboarding = location.pathname === '/onboarding'
  if (!prefsLoading && prefs && !prefs.onboarded && !onOnboarding) {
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
        <div className="mx-auto flex w-full max-w-5xl items-center gap-4 px-6 py-4">
          <Link
            to="/"
            className="font-display text-2xl font-black tracking-wider text-foreground"
          >
            <span className="bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-transparent [-webkit-text-stroke:2px_rgb(var(--wood-border))]">
              EduPlay
            </span>
          </Link>
          <nav className="flex items-center gap-1">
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
          <div className="ml-auto flex items-center gap-3">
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
