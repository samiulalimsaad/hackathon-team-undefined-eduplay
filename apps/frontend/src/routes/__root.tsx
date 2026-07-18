import { createRootRoute, Outlet } from '@tanstack/react-router'
import { AnimatedBackground } from '../components/ui-game/AnimatedBackground'
import { BananaMonkeyCursor } from '../components/ui-game/BananaMonkeyCursor'
import { SoundControlButton } from '../components/ui-game/SoundControlButton'

/**
 * Root route — renders the matched child route, plus app-wide overlays:
 * the jungle background image (so every page, including /login, wears the
 * same scene), the custom banana-monkey cursor, and the floating sound
 * control button.
 */
export const Route = createRootRoute({
  component: () => (
    <>
      <AnimatedBackground />
      <Outlet />
      <BananaMonkeyCursor />
      <SoundControlButton />
    </>
  ),
})
