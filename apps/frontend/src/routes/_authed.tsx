import { createFileRoute } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { authClient, useSession } from '../api/client'
import { AppShell } from '../components/AppShell'

/**
 * Pathless layout route that gates every child route behind a session —
 * a real login or a silent guest (anonymous) session — so nobody has to see
 * a login form before trying a game. Session is read client-side via
 * better-auth's useSession.
 */
export const Route = createFileRoute('/_authed')({
  component: AuthedLayout,
})

function AuthedLayout() {
  const { data: session, isPending } = useSession()
  const signingInAsGuest = useRef(false)
  const hadSession = useRef(false)

  useEffect(() => {
    if (!isPending && !session && !signingInAsGuest.current) {
      signingInAsGuest.current = true
      authClient.signIn.anonymous().finally(() => {
        signingInAsGuest.current = false
      })
    }
  }, [isPending, session])

  useEffect(() => {
    if (session) {
      hadSession.current = true
    } else if (hadSession.current && import.meta.env.DEV) {
      // Session flipped back to null/pending after being established once —
      // this unmounts AppShell (and everything under it) and is a suspected
      // trigger for the "game restarts mid-play" bug. See
      // gameStore.startedFor for the fix; this log is diagnostic only.
      console.debug('[_authed] session lost after being established', { isPending })
    }
  }, [session, isPending])

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isPending || !session ? (
        <motion.div
          key="session-loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="flex min-h-full items-center justify-center bg-background text-muted"
        >
          <span className="animate-pulse text-sm">Loading…</span>
        </motion.div>
      ) : (
        <motion.div
          key="app-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="min-h-full"
        >
          <AppShell />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
