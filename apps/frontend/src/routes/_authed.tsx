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

  useEffect(() => {
    if (!isPending && !session && !signingInAsGuest.current) {
      signingInAsGuest.current = true
      authClient.signIn.anonymous().finally(() => {
        signingInAsGuest.current = false
      })
    }
  }, [isPending, session])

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
