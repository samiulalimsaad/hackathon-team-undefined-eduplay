import { Router } from "express";
import mongoose from "mongoose";
import { CareerPathCreateSchema } from "@eduplay/schemas";
import { CareerPathModel } from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const careerPathsRouter = Router();

type LeanSubtopic = {
  _id: unknown;
  name: string;
  rationale?: string | null;
  aiGenerated?: boolean | null;
};

type LeanItem = {
  _id: unknown;
  name: string;
  aiGenerated?: boolean | null;
  subtopics?: LeanSubtopic[] | null;
};

type LeanCareerPath = {
  _id: unknown;
  userId: string;
  title: string;
  items?: LeanItem[] | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

// Maps a lean Mongo career-path doc (ObjectIds, Dates, nested subdocs) to the
// plain JSON shape the frontend expects (all ids as strings, dates as ISO).
function toCareerPathDto(doc: LeanCareerPath) {
  return {
    id: String(doc._id),
    title: doc.title,
    items: (doc.items ?? []).map((item) => ({
      id: String(item._id),
      name: item.name,
      aiGenerated: Boolean(item.aiGenerated),
      subtopics: (item.subtopics ?? []).map((subtopic) => ({
        id: String(subtopic._id),
        name: subtopic.name,
        rationale: subtopic.rationale ?? undefined,
        aiGenerated: Boolean(subtopic.aiGenerated),
      })),
    })),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

// GET /api/career-paths -> { careerPaths: CareerPath[] }
careerPathsRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const docs = await CareerPathModel.find({ userId: user.id })
      .sort({ updatedAt: -1 })
      .lean();

    return res.json({ careerPaths: docs.map((d) => toCareerPathDto(d)) });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// GET /api/career-paths/:id -> the mapped career path, top-level (not wrapped)
careerPathsRouter.get("/:id", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Career path not found" });
    }

    const doc = await CareerPathModel.findOne({
      _id: req.params.id,
      userId: user.id,
    }).lean();
    if (!doc) return res.status(404).json({ error: "Career path not found" });

    return res.json(toCareerPathDto(doc));
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// POST /api/career-paths -> validate + create, 201 with mapped doc
careerPathsRouter.post("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const parsed = CareerPathCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid career path", issues: parsed.error.issues });
    }

    const created = await CareerPathModel.create({
      userId: user.id,
      ...parsed.data,
    });

    return res.status(201).json(toCareerPathDto(created.toObject()));
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// PUT /api/career-paths/:id -> validate + full-replace update
careerPathsRouter.put("/:id", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const parsed = CareerPathCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid career path", issues: parsed.error.issues });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Career path not found" });
    }

    const doc = await CareerPathModel.findOneAndUpdate(
      { _id: req.params.id, userId: user.id },
      { $set: { title: parsed.data.title, items: parsed.data.items } },
      { new: true },
    ).lean();
    if (!doc) return res.status(404).json({ error: "Career path not found" });

    return res.json(toCareerPathDto(doc));
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// DELETE /api/career-paths/:id -> 204 on success
careerPathsRouter.delete("/:id", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Career path not found" });
    }

    const doc = await CareerPathModel.findOneAndDelete({
      _id: req.params.id,
      userId: user.id,
    });
    if (!doc) return res.status(404).json({ error: "Career path not found" });

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
