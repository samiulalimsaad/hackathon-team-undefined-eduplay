import { createRootRoute, Outlet } from '@tanstack/react-router'
import { AnimatedBackground } from '../components/ui-game/AnimatedBackground'
import { BananaMonkeyCursor } from '../components/ui-game/BananaMonkeyCursor'

/**
 * Root route — renders the matched child route, plus app-wide overlays:
 * the jungle background image (so every page, including /login, wears the
 * same scene), and the custom banana-monkey cursor.
 */
export const Route = createRootRoute({
  component: () => (
    <>
      <AnimatedBackground />
      <Outlet />
      <BananaMonkeyCursor />
    </>
  ),
})
