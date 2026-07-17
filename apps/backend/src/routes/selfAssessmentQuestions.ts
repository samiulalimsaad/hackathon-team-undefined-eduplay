import { Router } from "express";
import { SelfAssessmentQuestionModel } from "../models/index.js";

export const selfAssessmentQuestionsRouter = Router();

// GET /api/self-assessment-questions?subtopicId=... -> returns the 3 questions with their 5 levels each.
selfAssessmentQuestionsRouter.get("/", async (req, res) => {
  try {
    const { subtopicId } = req.query;
    if (!subtopicId || typeof subtopicId !== "string") {
      return res.status(400).json({ error: "subtopicId query parameter is required" });
    }

    const questions = await SelfAssessmentQuestionModel.find({ subtopicId }).lean();
    return res.json({ questions });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
