import bgImage from '../assets/image/bg.webp'
import { GameButton, GlassPanel } from './ui-game'

interface GlobalErrorPageProps {
  error?: unknown
  onRetry?: () => void
  title?: string
  description?: string
}

/**
 * Full-screen fallback shown when a route or the app shell crashes.
 * Uses plain browser navigation so it still works even if the router failed.
 */
export function GlobalErrorPage({
  onRetry,
  title = 'Something went wrong',
  description = "We hit a problem loading this part of EduPlay. You can try again, reload the page, or head back home.",
}: GlobalErrorPageProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-bg-grad-start via-bg-grad-mid to-bg-grad-end"
      >
        <img
          src={bgImage}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-[rgb(8_16_12_/_0.84)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgb(var(--neon-violet)/0.14),transparent_45%),radial-gradient(circle_at_80%_70%,rgb(var(--neon-cyan)/0.10),transparent_45%)]" />
      </div>

      <GlassPanel
        glow="gold"
        className="relative z-10 w-full max-w-2xl rounded-[28px] px-6 py-7 text-center text-cream shadow-[0_24px_80px_rgb(0_0_0/0.45)] sm:px-8 sm:py-8"
      >
        <div className="mx-auto flex max-w-lg flex-col items-center gap-4">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-wood-border/70 bg-black/20 text-3xl shadow-[inset_0_2px_0_rgb(255,255,255/0.18)]">
            !
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl font-black tracking-tight text-cream sm:text-4xl">
              {title}
            </h1>
            <p className="text-sm leading-6 text-cream/80 sm:text-base">
              {description}
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-3 pt-2">
            {onRetry ? (
              <GameButton variant="secondary" onClick={onRetry}>
                Try again
              </GameButton>
            ) : null}
            <GameButton
              variant="primary"
              onClick={() => {
                window.location.assign('/')
              }}
            >
              Go home
            </GameButton>
            <GameButton
              variant="ghost"
              onClick={() => {
                window.location.reload()
              }}
            >
              Reload page
            </GameButton>
          </div>
        </div>
      </GlassPanel>
    </div>
  )
}

export default GlobalErrorPage
