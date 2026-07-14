import { Router } from "express";
import {
  GameModel,
  LearnCardModel,
  QuizQuestionModel,
  ProfileModel,
  UserProgressModel,
  SubtopicModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { scoreResult, xpForScore } from "../lib/scoring.js";
import { getLeaderboard } from "../lib/leaderboard.js";
import { levelForXp } from "../lib/leveling.js";
import { awardBadges, type AwardedBadge } from "../lib/badges.js";
import type { Engine } from "@eduplay/schemas";

export const scoreRouter = Router();

// POST /api/score  body: { subtopicId, result }
scoreRouter.post("/score", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { subtopicId, result } = req.body ?? {};
    if (!subtopicId) {
      return res.status(400).json({ error: "subtopicId required" });
    }

    const game = await GameModel.findOne({ subtopicId }).lean();
    if (!game) return res.status(404).json({ error: "No game for subtopic" });

    const outcome = scoreResult(
      game.engine as Engine,
      game.contentJson,
      result,
    );

    let newBadges: AwardedBadge[] = [];

    if (outcome.valid) {
      const xp = xpForScore(outcome.score);
      // Profile.xp is authoritative: increment it once, then mirror the new
      // total to the leaderboard (setScore, not addXp) so Redis and Mongo agree
      // and XP is never double-counted.
      const profile = await ProfileModel.findOneAndUpdate(
        { userId: user.id },
        { $inc: { xp } },
        { upsert: true, new: true },
      ).lean();
      // Keep level in sync with the new XP total.
      await ProfileModel.updateOne(
        { userId: user.id },
        { $set: { level: levelForXp(profile?.xp ?? xp) } },
      );
      const leaderboard = await getLeaderboard();
      await leaderboard.setScore(user.id, profile?.xp ?? xp);

      // firstWin: the user had zero completed subtopics BEFORE this submission.
      const completedBefore = await UserProgressModel.countDocuments({
        userId: user.id,
        completed: true,
      });
      const firstWin = completedBefore === 0;

      await UserProgressModel.updateOne(
        { userId: user.id, subtopicId },
        {
          $set: { completed: true },
          $max: { bestScore: outcome.score },
        },
        { upsert: true },
      );

      // topicComplete: after this win, all subtopics of THIS subtopic's topic
      // are completed by the user.
      let topicComplete = false;
      const subtopic = await SubtopicModel.findById(subtopicId).lean();
      if (subtopic) {
        const topicSubtopics = await SubtopicModel.find(
          { topicId: subtopic.topicId },
          { _id: 1 },
        ).lean();
        const completedInTopic = await UserProgressModel.countDocuments({
          userId: user.id,
          completed: true,
          subtopicId: { $in: topicSubtopics.map((s: any) => s._id) },
        });
        topicComplete =
          topicSubtopics.length > 0 &&
          completedInTopic === topicSubtopics.length;
      }

      newBadges = await awardBadges(user.id, { firstWin, topicComplete });
    }

    const learnCardDoc = await LearnCardModel.findOne({ subtopicId }).lean();
    const quizDocs = await QuizQuestionModel.find({ subtopicId }).lean();
    // Strip correctIndex/explanation so answers never leak to the client.
    const quiz = quizDocs.map((q: any) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
    }));

    return res.json({
      score: outcome.score,
      correct: outcome.correct,
      learnCard: learnCardDoc?.markdown ?? null,
      quiz,
      newBadges,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
