import { z } from "zod";

export const SKILL_STATUSES = [
  "locked",
  "learning",
  "practicing",
  "proficient",
  "advanced",
  "expert",
  "master",
] as const;

export const SkillStatusSchema = z.enum(SKILL_STATUSES);

export type SkillStatus = z.infer<typeof SkillStatusSchema>;

export const MASTERY_LEVELS = [
  { key: "locked", label: "Locked", min: 0, max: 0, color: "gray" },
  { key: "learning", label: "Learning", min: 1, max: 15, color: "stone" },
  { key: "practicing", label: "Practicing", min: 16, max: 35, color: "green" },
  { key: "proficient", label: "Proficient", min: 36, max: 55, color: "cyan" },
  { key: "advanced", label: "Advanced", min: 56, max: 75, color: "blue" },
  { key: "expert", label: "Expert", min: 76, max: 90, color: "violet" },
  { key: "master", label: "Master", min: 91, max: 100, color: "gold" },
] as const;

export const MasteryFactorsSchema = z.object({
  bestScoreFactor: z.number().min(0).max(1),
  completionFactor: z.number().min(0).max(1),
  consistencyFactor: z.number().min(0).max(1),
  volumeFactor: z.number().min(0).max(1),
});

export type MasteryFactors = z.infer<typeof MasteryFactorsSchema>;

export const UserSkillSchema = z.object({
  id: z.string(),
  topicId: z.string(),
  topicName: z.string(),
  topicSlug: z.string(),
  status: SkillStatusSchema,
  masteryLevel: z.number().min(0).max(100),
  bestScore: z.number(),
  totalAttempts: z.number(),
  completedSubtopics: z.number(),
  totalSubtopics: z.number(),
  xpEarned: z.number(),
  unlockedAt: z.string().nullable(),
  favorited: z.boolean(),
  lastPracticedAt: z.string().nullable(),
  masteryFactors: MasteryFactorsSchema,
});

export type UserSkillResponse = z.infer<typeof UserSkillSchema>;

export const LockedSkillSchema = z.object({
  topicId: z.string(),
  topicName: z.string(),
  topicSlug: z.string(),
  completedSubtopics: z.number(),
  totalSubtopics: z.number(),
  progress: z.number().min(0).max(1),
});

export type LockedSkillResponse = z.infer<typeof LockedSkillSchema>;

export const SkillBucketResponseSchema = z.object({
  skills: z.array(UserSkillSchema),
  lockedSkills: z.array(LockedSkillSchema),
  stats: z.object({
    totalSkills: z.number(),
    unlockedCount: z.number(),
    masterCount: z.number(),
    totalXpFromSkills: z.number(),
    averageMastery: z.number(),
  }),
  recentlyUnlocked: z.array(UserSkillSchema),
});

export type SkillBucketResponse = z.infer<typeof SkillBucketResponseSchema>;

export const SkillFavoriteSchema = z.object({
  favorited: z.boolean(),
});
