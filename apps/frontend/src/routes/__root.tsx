import { createRootRoute, Outlet } from '@tanstack/react-router'

/** Root route — just renders the matched child route. */
export const Route = createRootRoute({
  component: () => <Outlet />,
})
