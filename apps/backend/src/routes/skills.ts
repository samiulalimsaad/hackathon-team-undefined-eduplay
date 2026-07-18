import { Router } from "express";
import {
  TopicModel,
  SubtopicModel,
  UserProgressModel,
  AttemptHistoryModel,
  UserSkillModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { computeMastery, recomputeUserSkill } from "../lib/skills.js";

export const skillsRouter = Router();

// GET /api/skills -> the signed-in user's full skill bucket.
// Computes mastery from cached UserSkill records, enriched with topic metadata.
skillsRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const topics = await TopicModel.find().lean();
    const topicIds = topics.map((t) => t._id);

    const subtopics = await SubtopicModel.find({ topicId: { $in: topicIds } })
      .sort({ order: 1 })
      .lean();

    const subtopicsByTopic = new Map<string, typeof subtopics>();
    for (const s of subtopics) {
      const key = String(s.topicId);
      const list = subtopicsByTopic.get(key);
      if (list) list.push(s);
      else subtopicsByTopic.set(key, [s]);
    }

    const allProgress = await UserProgressModel.find({ userId: user.id }).lean();
    const progressBySubtopic = new Map<
      string,
      { completed: boolean; bestScore: number }
    >(
      allProgress.map((p: any) => [
        String(p.subtopicId),
        {
          completed: Boolean(p.completed),
          bestScore: (p.bestScore as number) ?? 0,
        },
      ]),
    );

    const existingSkills = await UserSkillModel.find({ userId: user.id }).lean();
    const skillByTopic = new Map(
      existingSkills.map((s: any) => [String(s.topicId), s]),
    );

    const topicNameById = new Map(topics.map((t) => [String(t._id), t.name]));
    const topicSlugById = new Map(topics.map((t) => [String(t._id), t.slug]));

    const skills: any[] = [];
    const lockedSkills: any[] = [];

    for (const topic of topics) {
      const topicId = String(topic._id);
      const topicSubtopics = subtopicsByTopic.get(topicId) ?? [];
      const totalSubtopics = topicSubtopics.length;

      let completedSubtopics = 0;
      let topicBestScore = 0;
      for (const s of topicSubtopics) {
        const prog = progressBySubtopic.get(String(s._id));
        if (prog?.completed) completedSubtopics++;
        if ((prog?.bestScore ?? 0) > topicBestScore) {
          topicBestScore = prog!.bestScore;
        }
      }

      const isUnlocked = totalSubtopics > 0 && completedSubtopics === totalSubtopics;
      const existing = skillByTopic.get(topicId);

      if (!isUnlocked) {
        lockedSkills.push({
          topicId,
          topicName: topic.name,
          topicSlug: topic.slug,
          completedSubtopics,
          totalSubtopics,
          progress: totalSubtopics > 0 ? completedSubtopics / totalSubtopics : 0,
        });
        continue;
      }

      const attempts = await AttemptHistoryModel.find({
        userId: user.id,
        topicId: topic._id,
      })
        .sort({ createdAt: -1 })
        .lean();

      const scores = attempts.map((a: any) => a.aggregateScore as number);
      const totalAttempts = attempts.length;
      const xpEarned = attempts.reduce(
        (sum: number, a: any) => sum + ((a.xpAwarded as number) ?? 0),
        0,
      );

      let lastPracticedAt: string | null = null;
      if (attempts.length > 0) {
        lastPracticedAt = (attempts[0] as any).createdAt?.toISOString() ?? null;
      }

      const { masteryLevel, status, factors } = computeMastery({
        bestScore: topicBestScore,
        completedSubtopics,
        totalSubtopics,
        scores,
        totalAttempts,
      });

      skills.push({
        id: existing ? String(existing._id) : `new-${topicId}`,
        topicId,
        topicName: topic.name,
        topicSlug: topic.slug,
        status,
        masteryLevel,
        bestScore: topicBestScore,
        totalAttempts,
        completedSubtopics,
        totalSubtopics,
        xpEarned,
        unlockedAt: existing?.unlockedAt?.toISOString?.() ?? new Date().toISOString(),
        favorited: existing?.favorited ?? false,
        lastPracticedAt,
        masteryFactors: factors,
      });
    }

    skills.sort((a, b) => {
      if (a.favorited !== b.favorited) return a.favorited ? -1 : 1;
      return b.masteryLevel - a.masteryLevel;
    });

    const unlockedCount = skills.length;
    const masterCount = skills.filter((s) => s.status === "master").length;
    const totalXpFromSkills = skills.reduce((sum, s) => sum + s.xpEarned, 0);
    const averageMastery =
      unlockedCount > 0
        ? Math.round(
            skills.reduce((sum, s) => sum + s.masteryLevel, 0) / unlockedCount,
          )
        : 0;

    const recentlyUnlocked = [...skills]
      .filter((s) => s.unlockedAt)
      .sort(
        (a, b) =>
          new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime(),
      )
      .slice(0, 5);

    return res.json({
      skills,
      lockedSkills,
      stats: {
        totalSkills: topics.length,
        unlockedCount,
        masterCount,
        totalXpFromSkills,
        averageMastery,
      },
      recentlyUnlocked,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// PUT /api/skills/:topicId/favorite -> toggle favorite status
skillsRouter.put("/:topicId/favorite", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { topicId } = req.params;
    if (!topicId) {
      return res.status(400).json({ error: "topicId required" });
    }

    const skill = await UserSkillModel.findOne({ userId: user.id, topicId });
    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }

    skill.favorited = !skill.favorited;
    await skill.save();

    return res.json({ favorited: skill.favorited });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
