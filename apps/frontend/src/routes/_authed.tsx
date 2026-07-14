import { createFileRoute, Navigate } from '@tanstack/react-router'
import { useSession } from '../api/client'
import { AppShell } from '../components/AppShell'

/**
 * Pathless layout route that gates every child route behind an authenticated
 * session. While the session resolves, show a loader; if unauthenticated,
 * redirect to /login; otherwise render the app chrome (which renders the child
 * route via <Outlet/>). Session is read client-side via better-auth's useSession.
 */
export const Route = createFileRoute('/_authed')({
  component: AuthedLayout,
})

function AuthedLayout() {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <div className="flex min-h-full items-center justify-center bg-background text-muted">
        <span className="animate-pulse text-sm">Loading…</span>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <AppShell />
}
