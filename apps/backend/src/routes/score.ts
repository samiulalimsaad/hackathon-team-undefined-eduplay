import { Router } from "express";
import {
  GameModel,
  LearnCardModel,
  QuizQuestionModel,
  ProfileModel,
  UserProgressModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { scoreResult, xpForScore } from "../lib/scoring.js";
import { getLeaderboard } from "../lib/leaderboard.js";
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
      const leaderboard = await getLeaderboard();
      await leaderboard.setScore(user.id, profile?.xp ?? xp);
      await UserProgressModel.updateOne(
        { userId: user.id, subtopicId },
        {
          $set: { completed: true },
          $max: { bestScore: outcome.score },
        },
        { upsert: true },
      );
      // TODO next session: badge awarding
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
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
