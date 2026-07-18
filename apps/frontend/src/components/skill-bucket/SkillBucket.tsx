import { useState } from 'react'
import { motion } from 'framer-motion'
import { staggerContainer } from '../../lib/motion/variants'
import { useSkillBucket } from '../../api/useSkillBucket'
import type { UserSkillResponse, SkillStatus } from '@eduplay/schemas'
import { SkillCard } from './SkillCard'
import { SkillCardLocked } from './SkillCardLocked'
import { SkillStats } from './SkillStats'
import { SkillFilters, type SortOption } from './SkillFilters'
import { SkillUnlockCelebration } from './SkillUnlockCelebration'

const STATUS_ORDER: Record<SkillStatus, number> = {
  master: 6,
  expert: 5,
  advanced: 4,
  proficient: 3,
  practicing: 2,
  learning: 1,
  locked: 0,
}

export function SkillBucket() {
  const { data, isLoading, error, toggleFavorite } = useSkillBucket()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('mastery')
  const [celebrationSkill, setCelebrationSkill] = useState<UserSkillResponse | null>(null)

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-wood-light/50" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-wood-light/30" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load skills.
      </p>
    )
  }

  if (!data) return null

  const { skills, lockedSkills, stats } = data

  // Get unique topic names from unlocked skills for filter categories
  const categories = [...new Set(skills.map((s) => s.topicName))].sort()

  // Filter and sort skills
  let filteredSkills = [...skills]
  if (selectedCategory) {
    filteredSkills = filteredSkills.filter((s) => s.topicName === selectedCategory)
  }

  filteredSkills.sort((a, b) => {
    switch (sortBy) {
      case 'mastery':
        return b.masteryLevel - a.masteryLevel
      case 'recent':
        return (
          new Date(b.unlockedAt ?? 0).getTime() -
          new Date(a.unlockedAt ?? 0).getTime()
        )
      case 'name':
        return a.topicName.localeCompare(b.topicName)
      case 'xp':
        return b.xpEarned - a.xpEarned
      default:
        return 0
    }
  })

  // Filter locked skills by category too
  let filteredLocked = [...lockedSkills]
  if (selectedCategory) {
    filteredLocked = filteredLocked.filter((s) => s.topicName === selectedCategory)
  }
  filteredLocked.sort((a, b) => b.progress - a.progress)

  return (
    <div className="space-y-4">
      <SkillStats stats={stats} />

      {(categories.length > 0 || lockedSkills.length > 0) && (
        <SkillFilters
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      )}

      {skills.length === 0 && lockedSkills.length === 0 ? (
        <div className="space-y-3 py-8 text-center">
          <span className="text-4xl" aria-hidden="true">🎓</span>
          <p className="text-sm text-cream/70">
            No skills yet — complete topics to unlock your first skill!
          </p>
        </div>
      ) : (
        <>
          {filteredSkills.length > 0 && (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {filteredSkills.map((skill) => (
                <SkillCard
                  key={skill.topicId}
                  skill={skill}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </motion.div>
          )}

          {filteredLocked.length > 0 && (
            <>
              <div className="space-y-1 pt-2">
                <h3 className="font-display text-sm font-bold text-foreground">
                  Up Next
                </h3>
                <p className="text-xs text-muted">
                  Complete subtopics to unlock these skills.
                </p>
              </div>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {filteredLocked.map((skill) => (
                  <SkillCardLocked key={skill.topicId} skill={skill} />
                ))}
              </motion.div>
            </>
          )}
        </>
      )}

      <SkillUnlockCelebration
        skill={celebrationSkill}
        onClose={() => setCelebrationSkill(null)}
      />
    </div>
  )
}
