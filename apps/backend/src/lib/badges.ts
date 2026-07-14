import { BadgeModel, UserBadgeModel } from "../models/index.js";

/** Which badge triggers fired during a scoring/quiz submission. */
export interface BadgeContext {
  firstWin?: boolean;
  perfectQuiz?: boolean;
  topicComplete?: boolean;
}

/** Awarded badge summary returned to the client. */
export interface AwardedBadge {
  name: string;
  criteria: string;
}

// Map each trigger to the exact Badge.name another agent seeds.
const TRIGGER_TO_NAME: Record<keyof BadgeContext, string> = {
  firstWin: "First Win",
  perfectQuiz: "Perfect Quiz",
  topicComplete: "Topic Master",
};

/**
 * For each fired trigger, insert a UserBadge if the user does not already own it.
 * The unique {userId,badgeId} index dedupes: duplicate-key errors (11000) mean
 * the badge was already owned and are skipped. Missing Badge docs are skipped
 * gracefully. Returns only the badges NEWLY awarded in this call.
 */
export async function awardBadges(
  userId: string,
  ctx: BadgeContext,
): Promise<AwardedBadge[]> {
  const awarded: AwardedBadge[] = [];

  for (const key of Object.keys(TRIGGER_TO_NAME) as (keyof BadgeContext)[]) {
    if (!ctx[key]) continue;

    const badge = await BadgeModel.findOne({ name: TRIGGER_TO_NAME[key] }).lean();
    if (!badge) continue; // Badge not seeded yet — skip gracefully.

    try {
      await UserBadgeModel.create({ userId, badgeId: badge._id });
      awarded.push({ name: badge.name, criteria: badge.criteria });
    } catch (error) {
      // Duplicate key => already owned; skip. Anything else is a real error.
      if ((error as { code?: number }).code !== 11000) throw error;
    }
  }

  return awarded;
}
