import { Router } from "express";
import {
  TopicModel,
  SubtopicModel,
  UserProgressModel,
  GameShellModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const topicsRouter = Router();

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// POST /api/topics/resolve -> find-or-create a Topic + Subtopic by name.
// Powers QuickPlay's freeform text inputs: a typed topic/subtopic that
// doesn't exist yet is created so AI content generation has an id to key on.
topicsRouter.post("/resolve", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { topicName, subtopicName } = req.body ?? {};
    const trimmedTopic = typeof topicName === "string" ? topicName.trim() : "";
    const trimmedSubtopic =
      typeof subtopicName === "string" ? subtopicName.trim() : "";
    if (!trimmedTopic || !trimmedSubtopic) {
      return res
        .status(400)
        .json({ error: "topicName and subtopicName are required" });
    }

    const nameExact = (name: string) =>
      new RegExp(`^${escapeRegex(name)}$`, "i");

    let topic = await TopicModel.findOne({ name: nameExact(trimmedTopic) });
    if (!topic) {
      const slug = slugify(trimmedTopic);
      try {
        topic = await TopicModel.create({ name: trimmedTopic, slug });
      } catch (err: any) {
        if (err?.code === 11000) {
          topic = await TopicModel.findOne({ slug });
        }
        if (!topic) throw err;
      }
    }

    let subtopic = await SubtopicModel.findOne({
      topicId: topic._id,
      name: nameExact(trimmedSubtopic),
    });
    if (!subtopic) {
      const order = await SubtopicModel.countDocuments({ topicId: topic._id });
      subtopic = await SubtopicModel.create({
        topicId: topic._id,
        name: trimmedSubtopic,
        order,
        validEngines: [],
      });
    }

    return res.json({
      topicId: String(topic._id),
      subtopicId: String(subtopic._id),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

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

    // Fetch all active game shells to compute categories for subtopics
    const gameShells = await GameShellModel.find({ active: true }).lean();
    const shellCategoryMap = new Map<string, string[]>();
    for (const shell of gameShells) {
      shellCategoryMap.set(shell.engineId, shell.categories);
    }

    // The engine is chosen per play from prefs, so a subtopic advertises its
    // category set (union of its valid engines' categories) instead of one engine.
    const categoriesFor = (validEngines?: string[]): string[] => {
      const engines = validEngines?.length ? validEngines : gameShells.map((s) => s.engineId);
      const cats = new Set<string>();
      for (const e of engines) {
        const categories = shellCategoryMap.get(e);
        if (categories) {
          for (const c of categories) cats.add(c);
        }
      }
      return [...cats];
    };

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
          categories: categoriesFor(s.validEngines),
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
