import { motion } from 'framer-motion'
import { useLeaderboard } from '../api/useLeaderboard'
import { useProfile } from '../api/useProfile'
import { GlassPanel } from '../components/ui-game'
import { staggerContainer, staggerItem } from '../lib/motion/variants'

const PODIUM_STYLES = [
  { medal: '🥇', className: 'border-gold/50 bg-gold/10 shadow-glow-gold' },
  { medal: '🥈', className: 'border-neon-cyan/40 bg-neon-cyan/10 shadow-glow-accent' },
  { medal: '🥉', className: 'border-neon-violet/40 bg-neon-violet/10 shadow-glow-sm' },
] as const

/** Global leaderboard: ranked list of players by XP, with a podium for the top 3. */
export function Leaderboard() {
  const { data, error, isLoading } = useLeaderboard()
  const { data: profile } = useProfile()

  if (isLoading) {
    return (
      <p className="animate-pulse text-sm text-muted">Loading leaderboard…</p>
    )
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load leaderboard.
      </p>
    )
  }

  const rows = data?.leaderboard ?? []
  const currentUserId = profile?.user.id

  return (
    <div className="space-y-6 pt-4 pb-16">
      <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
        Leaderboard
      </h2>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">No scores yet — be the first!</p>
      ) : (
        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-2"
        >
          {rows.map((row, i) => {
            const podium = i < 3 ? PODIUM_STYLES[i] : null
            const isCurrentUser = currentUserId === row.userId

            return (
              <motion.li key={row.userId} variants={staggerItem}>
                <GlassPanel
                  className={`flex items-center justify-between gap-4 px-5 py-3 ${
                    podium ? podium.className : ''
                  } ${isCurrentUser ? 'ring-2 ring-neon-cyan' : ''}`}
                >
                  <span className="flex items-center gap-3 text-cream">
                    <span className="w-8 text-right font-display text-lg">
                      {podium ? podium.medal : `#${i + 1}`}
                    </span>
                    <span className="truncate">
                      {row.displayName}
                      {row.isGuest && (
                        <span className="ml-2 text-xs text-muted">(guest)</span>
                      )}
                      {isCurrentUser && (
                        <span className="ml-2 text-xs text-neon-cyan">(you)</span>
                      )}
                    </span>
                  </span>
                  <span className="flex items-center gap-4">
                    <span className="rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood px-2.5 py-0.5 text-xs font-bold text-cream shadow-[inset_0_1px_0_rgb(255,255,255/0.3)]">
                      Lv {row.level}
                    </span>
                    <span className="font-display tabular-nums text-neon-cyan">
                      {row.score}
                    </span>
                  </span>
                </GlassPanel>
              </motion.li>
            )
          })}
        </motion.ul>
      )}
    </div>
  )
}

export default Leaderboard
