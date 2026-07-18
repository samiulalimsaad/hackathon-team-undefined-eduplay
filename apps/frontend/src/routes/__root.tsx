import {
  createRootRoute,
  Outlet,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { AnimatedBackground } from '../components/ui-game/AnimatedBackground'
import { BananaMonkeyCursor } from '../components/ui-game/BananaMonkeyCursor'
import { Butterfly } from '../components/ui-game/Butterfly'
import { CuriousMonkey } from '../components/ui-game/monkey'
import { SoundControlButton } from '../components/ui-game/SoundControlButton'
import { GlobalErrorPage } from '../components/GlobalErrorPage'

/**
 * Root route — renders the matched child route, plus app-wide overlays:
 * the jungle background image (so every page, including /login, wears the
 * same scene), the ambient butterfly fly-by, the curious-monkey peek,
 * the custom banana-monkey cursor, and the floating sound control
 * button.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const Route = createRootRoute({
  errorComponent: RootErrorComponent,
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

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <GlobalErrorPage
      error={error}
      onRetry={reset}
      title="This screen crashed"
      description="We couldn't finish loading this page. Try rendering it again, reload the app, or head back home."
    />
  )
}
