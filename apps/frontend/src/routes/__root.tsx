import { createRootRoute, Outlet } from '@tanstack/react-router'
import { BananaMonkeyCursor } from '../components/ui-game/BananaMonkeyCursor'

/** Root route — renders the matched child route plus the global cursor overlay. */
export const Route = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <BananaMonkeyCursor />
    </>
  ),
})
