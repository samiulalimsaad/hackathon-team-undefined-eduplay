import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { authClient } from '../api/client'
import { useProfile } from '../api/useProfile'
import { usePreferences } from '../api/usePreferences'
import { useThemeStore } from '../store/themeStore'

/**
 * Authenticated app chrome: brand + nav + XP pill + theme toggle + sign out,
 * with the active route rendered below via <Outlet/>.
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
  const navActive = 'bg-surface-2 text-foreground'

  return (
    <div className="min-h-full bg-background text-foreground">
      <header className="border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-4 px-6 py-4">
          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            EduPlay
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
              <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-accent">
                Lv {level ?? 1} · {xp ?? 0} XP
              </span>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="rounded-lg border border-border p-1.5 text-muted hover:bg-surface-2 hover:text-foreground"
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
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default AppShell
