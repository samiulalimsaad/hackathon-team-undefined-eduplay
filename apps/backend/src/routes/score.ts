import { Router } from "express";
import {
  LearnCardModel,
  ProfileModel,
  UserProgressModel,
  SubtopicModel,
  TopicModel,
  GameSessionModel,
  AttemptHistoryModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { scoreResult, xpForScore } from "../lib/scoring.js";
import { getLeaderboard } from "../lib/leaderboard.js";
import { levelForXp } from "../lib/leveling.js";
import { awardBadges, type AwardedBadge } from "../lib/badges.js";
import { recomputeUserSkill } from "../lib/skills.js";
import { isAiConfigured } from "../lib/ai/index.js";
import { generateLearnCard } from "../lib/ai/generateLearnCard.js";
import type { Engine } from "@eduplay/schemas";

export const scoreRouter = Router();

// POST /api/score  body: { playId, questionIndex, result }
// Scores a single question within a multi-question play session.
// After the last question, computes aggregate score and awards XP/badges.
scoreRouter.post("/score", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { playId, questionIndex, result } = req.body ?? {};
    if (playId === undefined || questionIndex === undefined) {
      return res.status(400).json({ error: "playId and questionIndex required" });
    }

    // Score against THIS play's generated content (ownership-checked so a
    // playId can't be replayed against another user's session).
    const session = await GameSessionModel.findOne({
      _id: playId,
      userId: user.id,
    }).lean();
    if (!session) return res.status(404).json({ error: "Play session not found" });
    const subtopicId = String(session.subtopicId);
    const subtopic = await SubtopicModel.findById(subtopicId).lean();

    // Extract questions from session
    const contentData = session.contentJson as Record<string, unknown>;
    const questions = contentData.questions as Array<{ engine: string; contentJson: unknown }>;

    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: "Invalid session: no questions array" });
    }

    if (questionIndex < 0 || questionIndex >= questions.length) {
      return res.status(400).json({ error: `Invalid questionIndex: ${questionIndex}` });
    }

    // Idempotency guard for the final question: this play was already scored
    // (e.g. a retried request after the client didn't see the response).
    // Reconstruct the same response shape without re-running any side effect
    // (XP increment, attempt-history row, leaderboard write, badge award).
    if (session.status === "scored" && questionIndex === questions.length - 1) {
      const storedResults =
        ((session.contentJson as Record<string, unknown>).questionResults as
          Array<{ correct: boolean; score: number; engine: string; userAnswer: string; correctAnswer: string }>) ?? [];
      const totalScore = storedResults.reduce((sum, r) => sum + (r?.score ?? 0), 0);
      const aggScore = storedResults.length ? Math.round(totalScore / storedResults.length) : 0;
      const aggCorrect = storedResults.filter((r) => r?.correct).length > storedResults.length / 2;
      const learnCardDoc = await LearnCardModel.findOne({ subtopicId }).lean();
      return res.json({
        score: aggScore,
        correct: aggCorrect,
        perQuestion: storedResults,
        learnCard: learnCardDoc?.markdown ?? null,
        newBadges: [],
      });
    }

    const question = questions[questionIndex];
    const outcome = scoreResult(
      question.engine as Engine,
      question.contentJson,
      result,
    );

    // Store this question's result in the session
    const questionResults = (contentData.questionResults as Array<{
      correct: boolean;
      score: number;
      engine: string;
      userAnswer: string;
      correctAnswer: string;
    }>) || [];
    questionResults[questionIndex] = {
      correct: outcome.correct,
      score: outcome.score,
      engine: question.engine,
      userAnswer: outcome.userAnswer,
      correctAnswer: outcome.correctAnswer,
    };

    await GameSessionModel.updateOne(
      { _id: playId },
      { $set: { "contentJson.questionResults": questionResults } },
    );

    const isLastQuestion = questionIndex === questions.length - 1;
    let newBadges: AwardedBadge[] = [];
    let aggregateScore = 0;
    let aggregateCorrect = false;

    if (isLastQuestion) {
      // Compute aggregate score across all questions
      const totalScore = questionResults.reduce((sum, r) => sum + (r?.score ?? 0), 0);
      aggregateScore = Math.round(totalScore / questionResults.length);
      aggregateCorrect = questionResults.filter(r => r?.correct).length > questionResults.length / 2;

      const xp = xpForScore(aggregateScore);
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
          $max: { bestScore: aggregateScore },
        },
        { upsert: true },
      );

      // Durable, append-only record of this attempt (unlike UserProgress's
      // single overwritten bestScore) — powers the history view and the
      // performanceHistory signal fed back into AI generation in play.ts.
      if (subtopic) {
        await AttemptHistoryModel.create({
          userId: user.id,
          subtopicId,
          topicId: subtopic.topicId,
          engines: [...new Set(questionResults.map((r) => r.engine))],
          questionResults,
          aggregateScore,
          aggregateCorrect,
          xpAwarded: xp,
        });
      }

      // topicComplete: after this win, all subtopics of THIS subtopic's topic
      // are completed by the user.
      let topicComplete = false;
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

      // Keep the skill bucket cache fresh for this topic.
      if (subtopic) {
        void recomputeUserSkill(user.id, String(subtopic.topicId));
      }

      // Mark the play consumed (idempotent for replays of the same request).
      await GameSessionModel.updateOne(
        { _id: playId },
        { $set: { status: "scored" } },
      );
    }

    const learnCardDoc = await LearnCardModel.findOne({ subtopicId }).lean();
    let learnCardMarkdown = learnCardDoc?.markdown ?? null;

    // Lazily backfill + cache a learn card when this subtopic has none yet
    // (e.g. subtopics from seed-topics.ts, which never authors them up front).
    if (!learnCardMarkdown && subtopic && isAiConfigured()) {
      try {
        const topic = await TopicModel.findById(subtopic.topicId).lean();
        if (topic) {
          const markdown = await generateLearnCard(subtopic.name, topic.name);
          await LearnCardModel.create({ subtopicId, markdown });
          learnCardMarkdown = markdown;
        }
      } catch (genError) {
        process.stderr.write(`Learn card generation failed: ${String(genError)}\n`);
      }
    }

    return res.json({
      score: isLastQuestion ? aggregateScore : outcome.score,
      correct: isLastQuestion ? aggregateCorrect : outcome.correct,
      perQuestion: isLastQuestion ? questionResults : undefined,
      learnCard: isLastQuestion ? learnCardMarkdown : null,
      newBadges: isLastQuestion ? newBadges : [],
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
