import { Router } from "express";
import { z } from "zod";
import {
  CategorySchema,
  EngineSchema,
  PreferencesSchema,
  makeEnvelope,
  type Engine,
} from "@eduplay/schemas";

const StartPlayBodySchema = z.object({
  subtopicId: z.string().min(1, "subtopicId required"),
  preferredCategory: CategorySchema.optional(),
  preferredEngine: EngineSchema.optional(),
});
import {
  SubtopicModel,
  TopicModel,
  LearnCardModel,
  UserPreferencesModel,
  GameSessionModel,
  GameShellModel,
  ProfileModel,
  AttemptHistoryModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { env } from "../lib/env.js";
import { selectEngine } from "../lib/engineSelect.js";
import { generatePersonalizedContent } from "../lib/ai/generateContent.js";
import { isAiConfigured } from "../lib/ai/index.js";
import { isTransient } from "../lib/ai/generateValidated.js";
import { shuffleArray } from "../lib/shuffle.js";

export const playRouter = Router();

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Per-question retry budget. Protects the user from one-off provider failures
 * (overloaded, rate-limit, malformed output, schema mismatches) by retrying the
 * chosen engine a few times with linear backoff before giving up. The
 * `generateValidated` helper already has its own inner retries for transient
 * provider errors and Zod self-correction; this outer loop is the last line of
 * defence so the user doesn't see "We couldn't generate your game right now"
 * after a single hiccup. The frontend stays in the "generating" UI the whole
 * time — only when every attempt fails do we surface the error.
 */
const MAX_QUESTION_ATTEMPTS = 5;
const QUESTION_RETRY_BASE_DELAY_MS = 500;

/**
 * Shuffle content arrays server-side after AI generation so position never
 * hints at the answer. Each engine has different array fields to shuffle.
 */
function shuffleContent(engine: string, content: Record<string, unknown>): Record<string, unknown> {
  const c = { ...content }
  switch (engine) {
    case "match-connect":
      if (Array.isArray(c.left)) c.left = shuffleArray(c.left)
      if (Array.isArray(c.right)) c.right = shuffleArray(c.right)
      break
    case "sort-categorize":
      if (Array.isArray(c.items)) c.items = shuffleArray(c.items)
      break
    case "code-assembler":
      if (Array.isArray(c.shuffledLines)) c.shuffledLines = shuffleArray(c.shuffledLines)
      break
    case "sequence-builder":
      if (Array.isArray(c.steps)) c.steps = shuffleArray(c.steps)
      break
    case "sequence-sort":
      if (Array.isArray(c.steps)) c.steps = shuffleArray(c.steps)
      break
    case "swap-pairs":
      if (Array.isArray(c.tiles)) c.tiles = shuffleArray(c.tiles)
      break
    case "fill-the-blank":
      if (Array.isArray(c.tokenBank)) c.tokenBank = shuffleArray(c.tokenBank)
      break
    case "jigsaw-assembly":
      if (Array.isArray(c.pieces)) c.pieces = shuffleArray(c.pieces)
      break
    case "bug-hunter":
      if (Array.isArray(c.lines)) c.lines = shuffleArray(c.lines)
      break
    case "layout-match":
      if (Array.isArray(c.boxes)) c.boxes = shuffleArray(c.boxes)
      break
    case "path-connect":
      // Shuffling the nodes array order has no visual effect (the renderer
      // positions/looks up nodes by id, not array index). Mirror the layout
      // instead so the correct path isn't always drawn in the same
      // direction, regardless of how the AI laid it out.
      if (Array.isArray(c.nodes)) {
        const flipX = Math.random() < 0.5
        const flipY = Math.random() < 0.5
        c.nodes = c.nodes.map((n) => {
          const node = n as { x: number; y: number; [k: string]: unknown }
          return {
            ...node,
            x: flipX ? 1 - node.x : node.x,
            y: flipY ? 1 - node.y : node.y,
          }
        })
      }
      break
    case "banana-split-race":
      if (Array.isArray(c.questions)) {
        c.questions = c.questions.map((q) => {
          const question = q as { choices?: unknown[]; [k: string]: unknown }
          return Array.isArray(question.choices)
            ? { ...question, choices: shuffleArray(question.choices) }
            : question
        })
      }
      break
    case "lane-racer":
      if (Array.isArray(c.segments)) {
        c.segments = c.segments.map((s) => {
          const segment = s as { lanes?: unknown[]; [k: string]: unknown }
          return Array.isArray(segment.lanes)
            ? { ...segment, lanes: shuffleArray(segment.lanes) }
            : segment
        })
      }
      break
    // memory-match: frontend already shuffles the deck
  }
  return c
}

// POST /api/play/start  body: { subtopicId, preferredCategory?, preferredEngine? }
// AI selects an engine and generates personalized content, persists a
// GameSession, and returns it for rendering. Regenerates every play.
// If preferredEngine is provided and valid, it's used directly (skip AI selection).
playRouter.post("/start", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    if (!isAiConfigured()) {
      return res.status(503).json({
        error: `AI content generation is not configured (provider: ${env.AI_PROVIDER}).`,
      });
    }

    const parsedBody = StartPlayBodySchema.safeParse(req.body ?? {});
    if (!parsedBody.success) {
      return res.status(400).json({ error: parsedBody.error.issues[0]?.message ?? "Invalid request body" });
    }
    const { subtopicId, preferredCategory, preferredEngine } = parsedBody.data;

    const subtopic = await SubtopicModel.findById(subtopicId).lean();
    if (!subtopic) return res.status(404).json({ error: "Subtopic not found" });
    const topic = await TopicModel.findById(subtopic.topicId).lean();
    if (!topic) return res.status(404).json({ error: "Topic not found" });

    // Load user preferences (for AI prompt context)
    const savedDoc = await UserPreferencesModel.findOne({
      userId: user.id,
    }).lean();
    const prefs = PreferencesSchema.parse({
      preferredCategories: savedDoc?.preferredCategories ?? [],
      topicInterests: savedDoc?.topicInterests ?? [],
      subtopicInterests: savedDoc?.subtopicInterests ?? [],
      hints: savedDoc?.hints ?? {},
    });

    // Load user self-evaluation (for difficulty personalization)
    const profile = await ProfileModel.findOne({ userId: user.id }).lean();
    const selfEvaluation = profile?.selfEvaluation as { learningProblems: number; skills: number; consistency: number } | undefined ?? undefined;

    // Recent-performance signal (for AI difficulty personalization), derived
    // from the last few completed attempts across all subtopics.
    const RECENT_ATTEMPTS = 10;
    const recentAttempts = await AttemptHistoryModel.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .limit(RECENT_ATTEMPTS)
      .lean();
    let performanceHistory: { recentAvgScore: number; weakEngines: Engine[] } | undefined;
    if (recentAttempts.length > 0) {
      const recentAvgScore =
        recentAttempts.reduce((sum, a) => sum + a.aggregateScore, 0) / recentAttempts.length;

      const scoresByEngine = new Map<string, number[]>();
      for (const attempt of recentAttempts) {
        for (const qr of attempt.questionResults) {
          const scores = scoresByEngine.get(qr.engine) ?? [];
          scores.push(qr.score);
          scoresByEngine.set(qr.engine, scores);
        }
      }
      const WEAK_ENGINE_THRESHOLD = 50;
      const weakEngines = [...scoresByEngine.entries()]
        .filter(([, scores]) => scores.reduce((s, v) => s + v, 0) / scores.length < WEAK_ENGINE_THRESHOLD)
        .map(([engine]) => engine as Engine);

      performanceHistory = { recentAvgScore, weakEngines };
    }

    // Fetch all active game shells from DB. The `active` flag is the single
    // source of truth for engine enable/disable — when an admin flips it off
    // (or a seed omits it) that engine is excluded from selection here and
    // from the public /api/game-shells listing the UI reads.
    const gameShells = await GameShellModel.find({ active: true }).lean();
    if (gameShells.length === 0) {
      return res.status(503).json({ error: "No game shells available" });
    }

    // Determine valid engines: intersection of subtopic.validEngines and active game shells.
    // engineId is a free string at the DB layer (no enum constraint), so filter through
    // EngineSchema here rather than trusting it — a stale/typo'd DB value would otherwise
    // crash downstream ENGINE_CATEGORIES lookups in engineSelect.ts.
    const activeEngineIds: Engine[] = gameShells
      .map((s) => s.engineId)
      .filter((e): e is Engine => EngineSchema.safeParse(e).success);
    const validEngineIds = subtopic.validEngines?.length
      ? subtopic.validEngines.filter(
          (e): e is Engine => EngineSchema.safeParse(e).success && activeEngineIds.includes(e as Engine),
        )
      : activeEngineIds;

    if (validEngineIds.length === 0) {
      return res.status(400).json({ error: "No valid engines for this subtopic" });
    }

    // Hand the active set to selectEngine as a defense-in-depth check. Every
    // engine in `validEngineIds` is already active, so this is a no-op today;
    // it keeps a caller from passing a stale/inactive id in the future.
    const activeEngineIdSet = new Set<Engine>(activeEngineIds);

    // Use preferredEngine if provided and valid, otherwise pick deterministically
    let engineId: string;
    const preferredCategories = preferredCategory
      ? [preferredCategory]
      : prefs.preferredCategories;

    if (preferredEngine && validEngineIds.includes(preferredEngine)) {
      engineId = preferredEngine;
    } else {
      // Avoid repeating the last couple of engines this user played, so
      // variety doesn't collapse onto the same 1-2 engines every time.
      const RECENT_EXCLUDE = 3;
      const recentSessions = await GameSessionModel.find({ userId: user.id })
        .sort({ createdAt: -1 })
        .limit(RECENT_EXCLUDE)
        .select("engine")
        .lean();
      const recentEngineIds = new Set<string>(recentSessions.map((s) => s.engine));

      const candidates = validEngineIds.filter((e) => !recentEngineIds.has(e));
      const pool = candidates.length > 0 ? candidates : validEngineIds;

      engineId = selectEngine(pool, preferredCategories, Date.now(), activeEngineIdSet);
    }

    // Fetch learn card for AI context
    const learnCard = await LearnCardModel.findOne({ subtopicId }).lean();

    // Generate 5 questions per play session
    const QUESTIONS_PER_PLAY = 5;
    const questions: Array<{ engine: string; contentJson: unknown }> = [];

    for (let i = 0; i < QUESTIONS_PER_PLAY; i++) {
      // Pick engine for each question (variety across questions)
      let questionEngine = engineId;
      if (i > 0) {
        // After first question, pick from valid engines excluding recently used
        const recentEngines = questions.slice(-2).map(q => q.engine);
        const available = validEngineIds.filter(e => !recentEngines.includes(e));
        const pool = available.length > 0 ? available : validEngineIds;
        questionEngine = selectEngine(pool, preferredCategories, Date.now() + i, activeEngineIdSet);
      }

      const questionCtx = {
        prefs,
        subtopic: { id: String(subtopic._id), name: subtopic.name },
        topic: { name: topic.name, slug: topic.slug },
        learnContext: learnCard?.markdown,
        selfEvaluation,
        performanceHistory,
      };

      // Retry this question up to MAX_QUESTION_ATTEMPTS times with linear
      // backoff. The frontend's "Crafting your game…" spinner stays up the
      // whole time; we only surface the error if every attempt fails.
      let lastError: unknown;
      let questionGenerated = false;
      for (let attempt = 1; attempt <= MAX_QUESTION_ATTEMPTS; attempt++) {
        try {
          const innerContent = await generatePersonalizedContent(questionEngine as any, questionCtx);

          const shuffledContent = shuffleContent(questionEngine, innerContent as Record<string, unknown>);
          const contentJson = makeEnvelope(questionEngine as any, shuffledContent, {
            meta: { title: subtopic.name },
            rewards: { xp: 10 },
            localization: { language: "en" },
          });

          questions.push({ engine: questionEngine, contentJson });
          questionGenerated = true;
          break;
        } catch (genError) {
          lastError = genError;
          process.stderr.write(
            `Content generation failed for question ${i + 1} (engine ${questionEngine}, attempt ${attempt}/${MAX_QUESTION_ATTEMPTS}): ${String(genError)}\n`,
          );
          if (attempt < MAX_QUESTION_ATTEMPTS) {
            // Linear backoff between attempts; max extra wait is small
            // (500 + 1000 + 1500 + 2000ms) so the user isn't left hanging.
            await sleep(QUESTION_RETRY_BASE_DELAY_MS * attempt);
          }
        }
      }

      if (!questionGenerated) {
        if (questions.length === 0) {
          const friendlyMessage = isTransient(lastError)
            ? "Our AI is a little busy right now — please try again in a few seconds."
            : "We couldn't generate your game right now. Please try again.";
          return res.status(502).json({ error: friendlyMessage });
        }
        // Already have some questions; stop trying and ship the partial set.
        break;
      }
    }

    if (questions.length === 0) {
      return res.status(502).json({ error: "Failed to generate any questions." });
    }

    // Persist game session with all questions
    const session = await GameSessionModel.create({
      userId: user.id,
      subtopicId,
      engine: questions[0].engine,
      contentJson: { questions },
      prefsSnapshot: prefs,
      status: "active",
    });

    return res.json({
      playId: String(session._id),
      engine: questions[0].engine,
      questions: questions.map((q, i) => ({
        index: i,
        engine: q.engine,
        contentJson: q.contentJson,
      })),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
