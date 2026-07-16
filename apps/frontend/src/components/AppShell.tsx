import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { authClient } from '../api/client'
import { useProfile } from '../api/useProfile'
import { usePreferences } from '../api/usePreferences'
import { useThemeStore } from '../store/themeStore'
import { pageTransition } from '../lib/motion/variants'
import {
  AnimatedBackground,
  CurrencyPill,
  GameButton,
  XPBar,
} from './ui-game'

/**
 * Authenticated app chrome ("Game HUD"): brand + nav + XP bar + gem counter +
 * theme toggle + sign out, with the active route rendered below via <Outlet/>.
 */
export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: profile } = useProfile()
  const { data: prefs, isLoading: prefsLoading } = usePreferences()
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggle)

  const level = profile?.user.level
  const xp = profile?.user.xp

  // Gate the app behind onboarding: until preferences are saved, force the
  // onboarding route (but never redirect away from onboarding itself).
  const onOnboarding = location.pathname === '/onboarding'
  if (!prefsLoading && prefs && !prefs.onboarded && !onOnboarding) {
    return <Navigate to="/onboarding" replace />
  }

  async function handleSignOut() {
    await authClient.signOut()
    navigate({ to: '/login' })
  }

  const navBase =
    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors text-muted hover:text-foreground'
  const navActive = 'bg-surface-2 text-foreground shadow-glow-sm'

  // Gameplay screens need GPU/attention budget for their own animations —
  // keep the ambient background subtle there instead of competing with them.
  const inGameplay = location.pathname.startsWith('/play/')

  return (
    <div className="min-h-full text-foreground">
      <AnimatedBackground intensity={inGameplay ? 'subtle' : 'full'} />

      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-lg">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-4 px-6 py-4">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-foreground"
          >
            <span className="bg-gradient-to-r from-neon-violet to-neon-cyan bg-clip-text text-transparent">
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
            <Link
              to="/settings"
              className={navBase}
              activeProps={{ className: navActive }}
            >
              Settings
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {profile && (
              <>
                <XPBar xp={xp ?? 0} level={level ?? 1} compact />
                <CurrencyPill xp={xp ?? 0} />
              </>
            )}
            <GameButton
              variant="ghost"
              silent
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="!p-1.5"
            >
              {theme === 'dark' ? (
                // Sun
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                // Moon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </GameButton>
            <GameButton variant="secondary" onClick={handleSignOut}>
              Sign out
            </GameButton>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageTransition}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default AppShell
