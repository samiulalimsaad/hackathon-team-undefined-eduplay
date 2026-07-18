import { useEffect, useState } from 'react'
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
import bananaCursor from '../assets/image/banana-cursor.png'
import { pageTransition } from '../lib/motion/variants'
import { cn } from './ui-game/cn'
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
function BananaCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const media = window.matchMedia('(pointer: fine)')
    const syncEnabled = () => setEnabled(media.matches)
    syncEnabled()

    const handleMove = (event: MouseEvent) => {
      setVisible(true)
      setPosition({ x: event.clientX, y: event.clientY })
    }

    const handleLeave = () => setVisible(false)
    const handleEnter = () => setVisible(true)

    media.addEventListener('change', syncEnabled)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseout', handleLeave)
    window.addEventListener('mouseover', handleEnter)

    return () => {
      media.removeEventListener('change', syncEnabled)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseout', handleLeave)
      window.removeEventListener('mouseover', handleEnter)
    }
  }, [])

  if (!enabled) return null

  return (
    <img
      src={bananaCursor}
      alt=""
      aria-hidden
      className={cn(
        'pointer-events-none fixed left-0 top-0 z-[100] w-12 select-none transition-opacity duration-75',
        visible ? 'opacity-100' : 'opacity-0',
      )}
      style={{
        transform: `translate(${position.x - 10}px, ${position.y - 6}px)`,
      }}
    />
  )
}

export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: profile } = useProfile()
  const { data: prefs, isLoading: prefsLoading } = usePreferences()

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
    'rounded-full border-2 border-transparent px-3 py-1.5 font-display text-sm font-bold tracking-wide transition-all text-cream/85 hover:text-cream hover:border-wood-border/50'
  const navActive =
    'border-wood-border bg-gradient-to-b from-wood-light to-wood text-cream shadow-[inset_0_1px_0_rgb(255,255,255/0.3),0_2px_0_0_rgb(var(--wood-border))]'

  // Gameplay screens need GPU/attention budget for their own animations —
  // keep the ambient background subtle there instead of competing with them.
  const inGameplay = location.pathname.startsWith('/play/')
  const onTopicHome = location.pathname === '/'

  return (
    <div className="banana-cursor flex h-dvh flex-col overflow-hidden text-foreground">
      <BananaCursor />
      <AnimatedBackground intensity={inGameplay ? 'subtle' : 'full'} />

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
              to="/quickplay"
              className={navBase}
              activeProps={{ className: navActive }}
            >
              Quick Play
            </Link>
            <Link
              to="/leaderboard"
              className={navBase}
              activeProps={{ className: navActive }}
            >
              Leaderboard
            </Link>
            <Link
              to="/profile"
              className={navBase}
              activeProps={{ className: navActive }}
            >
              Profile
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {profile && (
              <>
                <XPBar xp={xp ?? 0} level={level ?? 1} compact />
                <CurrencyPill xp={xp ?? 0} />
              </>
            )}
            <GameButton variant="secondary" onClick={handleSignOut}>
              Sign out
            </GameButton>
          </div>
        </div>
      </header>

      <main
        className={cn(
          'mx-auto flex w-full flex-1 flex-col',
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
    </div>
  )
}

export default AppShell
