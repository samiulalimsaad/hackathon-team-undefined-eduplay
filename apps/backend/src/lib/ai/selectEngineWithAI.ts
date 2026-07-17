import { getProvider } from "./index.js";
import { GameSessionModel, GameShellModel } from "../../models/index.js";

/**
 * Engine info fetched from the database.
 */
interface EngineInfo {
  engineId: string;
  name: string;
  description: string;
  icon: string;
  categories: string[];
}

/**
 * Student's play history entry for context.
 */
interface PlayHistoryEntry {
  engine: string;
  subtopicName: string;
  playedAt: string;
}

/**
 * AI engine selection result.
 */
interface EngineSelectionResult {
  engine: string;
  reason: string;
}

/**
 * Fetch all active game shells from the database.
 */
async function fetchGameShells(): Promise<EngineInfo[]> {
  const shells = await GameShellModel.find({ active: true })
    .sort({ engineId: 1 })
    .lean();

  return shells.map((s) => ({
    engineId: s.engineId,
    name: s.name,
    description: s.description,
    icon: s.icon,
    categories: s.categories,
  }));
}

/**
 * Fetch recent play history for a student (last 20 plays).
 */
async function fetchStudentHistory(userId: string): Promise<PlayHistoryEntry[]> {
  const sessions = await GameSessionModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate("subtopicId", "name")
    .lean();

  return sessions.map((session) => ({
    engine: session.engine,
    subtopicName: (session.subtopicId as any)?.name ?? "Unknown",
    playedAt: session.createdAt?.toISOString() ?? new Date().toISOString(),
  }));
}

/**
 * Build the AI prompt for engine selection.
 */
function buildEngineSelectionPrompt(
  history: PlayHistoryEntry[],
  engines: EngineInfo[],
  topicName: string,
  subtopicName: string,
  preferredCategory?: string,
): string {
  const historyText =
    history.length > 0
      ? history
          .map(
            (h) => {
              const engine = engines.find((e) => e.engineId === h.engine);
              return `- ${engine?.name ?? h.engine} on "${h.subtopicName}" at ${h.playedAt}`;
            },
          )
          .join("\n")
      : "No previous plays.";

  const engineList = engines.map(
    (e) =>
      `- ${e.engineId}: ${e.name} - ${e.description} (categories: ${e.categories.join(", ")})`,
  ).join("\n");

  const categoryFilter = preferredCategory && preferredCategory !== "any"
    ? `\nThe user prefers games in the "${preferredCategory}" category.`
    : "\nThe user has no category preference — pick the best engine for variety.";

  return `You are an educational game selector. Based on the student's history and preferences, select the BEST game engine for this learning session.

Topic: "${topicName}"
Subtopic: "${subtopicName}"
${categoryFilter}

Available engines:
${engineList}

Student's recent play history:
${historyText}

Select the best engine by considering:
1. Variety - prioritize engines the student hasn't played recently
2. Engagement - if they scored well on an engine, try a different one
3. If they struggled with a concept, suggest an engine that reinforces it differently
4. The user's preferred category (if specified)
5. If the user has no history, pick randomly for variety

Return ONLY a JSON object with this exact shape and nothing else:
{
  "engine": "<engine-id>",
  "reason": "Brief explanation of why this engine was selected"
}

Engine IDs must be one of: ${engines.map((e) => e.engineId).join(", ")}`;
}

/**
 * Extract JSON from possibly wrapped text. Handles markdown fences and
 * leading/trailing prose the AI might emit around the JSON.
 */
function extractJson(text: string): unknown {
  // Direct parse
  try {
    return JSON.parse(text);
  } catch {
    // continue
  }

  // Try markdown fences
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // continue
    }
  }

  // Try first { ... } block
  const objMatch = text.match(/\{[\s\S]*\}/);
  if (objMatch) {
    try {
      return JSON.parse(objMatch[0]);
    } catch {
      // continue
    }
  }

  throw new Error(`No JSON found in response: ${text.slice(0, 200)}`);
}

/**
 * Select the best engine using AI based on student history.
 * Falls back to random selection if AI fails.
 */
export async function selectEngineWithAI(params: {
  userId: string;
  topicName: string;
  subtopicName: string;
  preferredCategory?: string;
  validEngineIds: string[];
}): Promise<{ engineId: string; name: string; icon: string }> {
  const {
    userId,
    topicName,
    subtopicName,
    preferredCategory,
    validEngineIds,
  } = params;

  // Fetch all active game shells from DB
  const allEngines = await fetchGameShells();
  const validEngines = allEngines.filter((e) => validEngineIds.includes(e.engineId));

  if (validEngines.length === 0) {
    throw new Error("No valid game shells available");
  }

  try {
    // Fetch student history
    const history = await fetchStudentHistory(userId);

    // Build prompt
    const prompt = buildEngineSelectionPrompt(
      history,
      validEngines,
      topicName,
      subtopicName,
      preferredCategory,
    );

    // Call AI — use generateText() for freeform responses (no schema forcing)
    const provider = getProvider();
    const text = await provider.generateText(prompt, { quality: "bulk" });

    // Parse and validate the JSON response
    const parsed = extractJson(text) as EngineSelectionResult;
    if (!parsed.engine || typeof parsed.engine !== "string") {
      throw new Error("AI response missing 'engine' field");
    }

    // Validate engine is in the valid list
    const selected = validEngines.find((e) => e.engineId === parsed.engine);
    if (selected) {
      return {
        engineId: selected.engineId,
        name: selected.name,
        icon: selected.icon,
      };
    }

    // AI returned an engine ID that's not in the valid list — log and fallback
    console.warn(
      `AI selected engine "${parsed.engine}" which is not in valid list [${validEngineIds.join(", ")}]`,
    );
  } catch (error) {
    console.error("AI engine selection failed, using fallback:", error);
  }

  // Fallback: random selection from valid engines
  const fallback = validEngines[Math.floor(Math.random() * validEngines.length)];
  return {
    engineId: fallback.engineId,
    name: fallback.name,
    icon: fallback.icon,
  };
}
