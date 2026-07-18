import {
  TopicModel,
  SubtopicModel,
  UserProgressModel,
  AttemptHistoryModel,
  UserSkillModel,
} from "../models/index.js";
import type { SkillStatus } from "@eduplay/schemas";

const MASTERY_THRESHOLDS: { status: SkillStatus; min: number }[] = [
  { status: "master", min: 91 },
  { status: "expert", min: 76 },
  { status: "advanced", min: 56 },
  { status: "proficient", min: 36 },
  { status: "practicing", min: 16 },
  { status: "learning", min: 1 },
];

function statusForMastery(score: number): SkillStatus {
  if (score === 0) return "locked";
  for (const t of MASTERY_THRESHOLDS) {
    if (score >= t.min) return t.status;
  }
  return "learning";
}

function standardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const sqDiffs = values.map((v) => (v - mean) ** 2);
  const avgSqDiff = sqDiffs.reduce((a, b) => a + b, 0) / sqDiffs.length;
  return Math.sqrt(avgSqDiff);
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/**
 * Compute the hybrid mastery score (0-100) for a topic given its attempt data.
 *
 * Factors (weighted):
 *   - Best score:           40%
 *   - Completion rate:      30%
 *   - Consistency (1-std):  20%
 *   - Volume (capped at 10):10%
 */
export function computeMastery(params: {
  bestScore: number;
  completedSubtopics: number;
  totalSubtopics: number;
  scores: number[];
  totalAttempts: number;
}): {
  masteryLevel: number;
  status: SkillStatus;
  factors: {
    bestScoreFactor: number;
    completionFactor: number;
    consistencyFactor: number;
    volumeFactor: number;
  };
} {
  const { bestScore, completedSubtopics, totalSubtopics, scores, totalAttempts } =
    params;

  const bestScoreFactor = clamp01(bestScore / 100);
  const completionFactor =
    totalSubtopics > 0 ? clamp01(completedSubtopics / totalSubtopics) : 0;

  const std = standardDeviation(scores);
  // std ranges 0-50 (since scores are 0-100). Lower std = more consistent.
  const consistencyFactor = clamp01(1 - std / 50);

  const volumeFactor = clamp01(totalAttempts / 10);

  const masteryLevel = Math.round(
    bestScoreFactor * 40 +
      completionFactor * 30 +
      consistencyFactor * 20 +
      volumeFactor * 10,
  );

  return {
    masteryLevel,
    status: statusForMastery(masteryLevel),
    factors: {
      bestScoreFactor: Math.round(bestScoreFactor * 100) / 100,
      completionFactor: Math.round(completionFactor * 100) / 100,
      consistencyFactor: Math.round(consistencyFactor * 100) / 100,
      volumeFactor: Math.round(volumeFactor * 100) / 100,
    },
  };
}

/**
 * Recompute and upsert a user's skill record for a given topic.
 * Called after scoring/quiz to keep the skill cache fresh.
 */
export async function recomputeUserSkill(
  userId: string,
  topicId: string,
): Promise<void> {
  const topic = await TopicModel.findById(topicId).lean();
  if (!topic) return;

  const subtopics = await SubtopicModel.find({ topicId }).lean();
  const totalSubtopics = subtopics.length;

  const progress = await UserProgressModel.find({
    userId,
    subtopicId: { $in: subtopics.map((s) => s._id) },
  }).lean();

  const progressBySubtopic = new Map(
    progress.map((p: any) => [
      String(p.subtopicId),
      { completed: Boolean(p.completed), bestScore: (p.bestScore as number) ?? 0 },
    ]),
  );

  let completedSubtopics = 0;
  let topicBestScore = 0;
  for (const p of progressBySubtopic.values()) {
    if (p.completed) completedSubtopics++;
    if (p.bestScore > topicBestScore) topicBestScore = p.bestScore;
  }

  const isUnlocked = totalSubtopics > 0 && completedSubtopics === totalSubtopics;

  const attempts = await AttemptHistoryModel.find({
    userId,
    topicId,
  })
    .sort({ createdAt: -1 })
    .lean();

  const scores = attempts.map((a: any) => a.aggregateScore as number);
  const totalAttempts = attempts.length;
  const xpEarned = attempts.reduce(
    (sum: number, a: any) => sum + ((a.xpAwarded as number) ?? 0),
    0,
  );

  let lastPracticedAt: Date | null = null;
  if (attempts.length > 0) {
    lastPracticedAt = (attempts[0] as any).createdAt as Date;
  }

  const existing = await UserSkillModel.findOne({ userId, topicId }).lean();

  if (!isUnlocked && !existing) {
    await UserSkillModel.create({
      userId,
      topicId,
      status: "locked",
      masteryLevel: 0,
      bestScore: topicBestScore,
      totalAttempts,
      completedSubtopics,
      totalSubtopics,
      xpEarned,
      unlockedAt: null,
      favorited: false,
      lastPracticedAt,
      masteryFactors: {
        bestScoreFactor: 0,
        completionFactor: 0,
        consistencyFactor: 0,
        volumeFactor: 0,
      },
    });
    return;
  }

  if (!isUnlocked && existing) {
    await UserSkillModel.updateOne(
      { userId, topicId },
      {
        $set: {
          bestScore: topicBestScore,
          totalAttempts,
          completedSubtopics,
          totalSubtopics,
          xpEarned,
          lastPracticedAt,
        },
      },
    );
    return;
  }

  const { masteryLevel, status, factors } = computeMastery({
    bestScore: topicBestScore,
    completedSubtopics,
    totalSubtopics,
    scores,
    totalAttempts,
  });

  const wasLocked = !existing || existing.status === "locked";
  const justUnlocked = wasLocked && isUnlocked;

  await UserSkillModel.findOneAndUpdate(
    { userId, topicId },
    {
      $set: {
        status,
        masteryLevel,
        bestScore: topicBestScore,
        totalAttempts,
        completedSubtopics,
        totalSubtopics,
        xpEarned,
        unlockedAt: justUnlocked ? new Date() : existing?.unlockedAt ?? new Date(),
        lastPracticedAt,
        masteryFactors: factors,
      },
      $setOnInsert: {
        userId,
        topicId,
        favorited: false,
      },
    },
    { upsert: true },
  );
}
