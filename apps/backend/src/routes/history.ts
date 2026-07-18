import { Router } from "express";
import {
  AttemptHistoryModel,
  SubtopicModel,
  TopicModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const historyRouter = Router();

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// GET /api/history?limit=&skip= -> the signed-in user's past attempts,
// newest first. Backed by AttemptHistory (durable, never overwritten),
// unlike UserProgress which only keeps a single best score per subtopic.
historyRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, Number(req.query.limit) || DEFAULT_LIMIT),
    );
    const skip = Math.max(0, Number(req.query.skip) || 0);

    const [attempts, total] = await Promise.all([
      AttemptHistoryModel.find({ userId: user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AttemptHistoryModel.countDocuments({ userId: user.id }),
    ]);

    const subtopicIds = [...new Set(attempts.map((a) => String(a.subtopicId)))];
    const topicIds = [...new Set(attempts.map((a) => String(a.topicId)))];

    const [subtopics, topics] = await Promise.all([
      SubtopicModel.find({ _id: { $in: subtopicIds } }).lean(),
      TopicModel.find({ _id: { $in: topicIds } }).lean(),
    ]);
    const subtopicNameById = new Map(
      subtopics.map((s) => [String(s._id), s.name]),
    );
    const topicNameById = new Map(topics.map((t) => [String(t._id), t.name]));

    return res.json({
      attempts: attempts.map((a) => ({
        id: String(a._id),
        subtopicId: String(a.subtopicId),
        subtopicName: subtopicNameById.get(String(a.subtopicId)) ?? "Unknown",
        topicName: topicNameById.get(String(a.topicId)) ?? "Unknown",
        engines: a.engines,
        questionResults: a.questionResults,
        aggregateScore: a.aggregateScore,
        aggregateCorrect: a.aggregateCorrect,
        xpAwarded: a.xpAwarded,
        createdAt: a.createdAt,
      })),
      total,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
