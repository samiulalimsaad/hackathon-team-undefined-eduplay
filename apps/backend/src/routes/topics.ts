import { Router } from "express";
import {
  TopicModel,
  SubtopicModel,
  GameModel,
  UserProgressModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const topicsRouter = Router();

// GET /api/topics -> all topics with their subtopics, per-user progress + locks.
topicsRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const topics = await TopicModel.find().lean();
    const topicIds = topics.map((t) => t._id);

    const subtopics = await SubtopicModel.find({ topicId: { $in: topicIds } })
      .sort({ order: 1 })
      .lean();
    const subtopicIds = subtopics.map((s) => s._id);

    // engine per subtopic (null when no game exists yet).
    const games = await GameModel.find(
      { subtopicId: { $in: subtopicIds } },
      { subtopicId: 1, engine: 1 },
    ).lean();
    const engineBySubtopic = new Map<string, string>(
      games.map((g: any) => [String(g.subtopicId), g.engine as string]),
    );

    // This user's progress, keyed by subtopic.
    const progress = await UserProgressModel.find({ userId: user.id }).lean();
    const progressBySubtopic = new Map<
      string,
      { completed: boolean; bestScore: number }
    >(
      progress.map((p: any) => [
        String(p.subtopicId),
        {
          completed: Boolean(p.completed),
          bestScore: (p.bestScore as number) ?? 0,
        },
      ]),
    );

    // Group subtopics under their topic, preserving the order-asc sort.
    const subtopicsByTopic = new Map<string, typeof subtopics>();
    for (const s of subtopics) {
      const key = String(s.topicId);
      const list = subtopicsByTopic.get(key);
      if (list) list.push(s);
      else subtopicsByTopic.set(key, [s]);
    }

    const responseTopics = topics.map((t) => {
      const list = subtopicsByTopic.get(String(t._id)) ?? [];
      let prevCompleted = false;
      const responseSubtopics = list.map((s, i) => {
        const prog = progressBySubtopic.get(String(s._id));
        const completed = prog?.completed ?? false;
        const bestScore = prog?.bestScore ?? 0;
        // order===0 (first) is always unlocked; others unlock when the
        // immediately-previous-order subtopic is completed.
        const locked = i === 0 ? false : !prevCompleted;
        prevCompleted = completed;
        return {
          id: String(s._id),
          name: s.name,
          order: s.order,
          engine: engineBySubtopic.get(String(s._id)) ?? null,
          completed,
          bestScore,
          locked,
        };
      });
      return {
        id: String(t._id),
        name: t.name,
        slug: t.slug,
        subtopics: responseSubtopics,
      };
    });

    return res.json({ topics: responseTopics });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
