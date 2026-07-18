import { Router } from "express";
import { QuizQuestionModel, ProfileModel, SubtopicModel } from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { getLeaderboard } from "../lib/leaderboard.js";
import { levelForXp } from "../lib/leveling.js";
import { awardBadges, type AwardedBadge } from "../lib/badges.js";
import { recomputeUserSkill } from "../lib/skills.js";

const XP_PER_CORRECT = 5;

export const quizRouter = Router();

// POST /api/quiz-result  body: { subtopicId, answers: number[] }
quizRouter.post("/quiz-result", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { subtopicId, answers } = req.body ?? {};
    if (!subtopicId || !Array.isArray(answers)) {
      return res
        .status(400)
        .json({ error: "subtopicId and answers[] required" });
    }

    const questions = await QuizQuestionModel.find({ subtopicId })
      .sort({ _id: 1 })
      .lean();

    // Compute correctness SERVER-SIDE; never trust a client-sent score.
    let correctCount = 0;
    questions.forEach((q: any, i: number) => {
      if (answers[i] === q.correctIndex) correctCount += 1;
    });

    const xpAwarded = correctCount * XP_PER_CORRECT;
    if (xpAwarded > 0) {
      // Profile.xp authoritative; mirror new total to leaderboard (no double count).
      const profile = await ProfileModel.findOneAndUpdate(
        { userId: user.id },
        { $inc: { xp: xpAwarded } },
        { upsert: true, new: true },
      ).lean();
      // Keep level in sync with the new XP total.
      await ProfileModel.updateOne(
        { userId: user.id },
        { $set: { level: levelForXp(profile?.xp ?? xpAwarded) } },
      );
      const leaderboard = await getLeaderboard();
      await leaderboard.setScore(user.id, profile?.xp ?? xpAwarded);
    }

    const perfectQuiz =
      correctCount === questions.length && questions.length > 0;
    let newBadges: AwardedBadge[] = [];
    if (perfectQuiz) {
      newBadges = await awardBadges(user.id, { perfectQuiz });
    }

    // Keep the skill bucket cache fresh for this subtopic's topic.
    const subtopic = await SubtopicModel.findById(subtopicId).lean();
    if (subtopic) {
      void recomputeUserSkill(user.id, String(subtopic.topicId));
    }

    return res.json({
      correctCount,
      total: questions.length,
      xpAwarded,
      newBadges,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
