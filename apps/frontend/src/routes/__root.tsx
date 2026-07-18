import { createRootRoute, Outlet } from '@tanstack/react-router'
import { AnimatedBackground } from '../components/ui-game/AnimatedBackground'
import { BananaMonkeyCursor } from '../components/ui-game/BananaMonkeyCursor'
import { Butterfly } from '../components/ui-game/Butterfly'
import { CuriousMonkey } from '../components/ui-game/CuriousMonkey'
import { SoundControlButton } from '../components/ui-game/SoundControlButton'

/**
 * Root route — renders the matched child route, plus app-wide overlays:
 * the jungle background image (so every page, including /login, wears the
 * same scene), the ambient butterfly fly-by, the curious-monkey peek,
 * the custom banana-monkey cursor, and the floating sound control
 * button.
 */
export const Route = createRootRoute({
  component: () => (
    <>
      <AnimatedBackground />
      <Butterfly />
      <Outlet />
      <BananaMonkeyCursor />
      <CuriousMonkey />
      <SoundControlButton />
    </>
  ),
})
