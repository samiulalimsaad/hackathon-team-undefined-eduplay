import { GlassPanel } from '../ui-game/GlassPanel'
import type { SkillBucketResponse } from '@eduplay/schemas'

interface SkillStatsProps {
  stats: SkillBucketResponse['stats']
}

type StatItemKey = keyof SkillBucketResponse['stats']

interface StatItem {
  key: StatItemKey
  label: string
  icon: string
  suffix?: string
}

const STAT_ITEMS: StatItem[] = [
  { key: 'unlockedCount', label: 'Skills Unlocked', icon: '🔓' },
  { key: 'masterCount', label: 'Mastered', icon: '👑' },
  { key: 'averageMastery', label: 'Avg Mastery', icon: '📊', suffix: '%' },
  { key: 'totalXpFromSkills', label: 'Skill XP', icon: '⚡' },
]

export function SkillStats({ stats }: SkillStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STAT_ITEMS.map((item) => (
        <GlassPanel key={item.key} className="space-y-1 p-4 text-center">
          <span className="text-lg" aria-hidden="true">{item.icon}</span>
          <p className="font-display text-2xl font-bold text-cream">
            {stats[item.key]}{item.suffix ?? ''}
          </p>
          <p className="text-xs text-cream/70">{item.label}</p>
        </GlassPanel>
      ))}
    </div>
  )
}
