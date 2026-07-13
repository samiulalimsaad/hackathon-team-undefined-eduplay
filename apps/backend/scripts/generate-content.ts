// ============================================================================
// OFFLINE SEED SCRIPT — never imported by the server; never runs at request
// time. Generates game content via the AI provider seam, validates it against
// the frozen engine schema, and inserts a Game doc. Run with `pnpm db:seed`.
// ============================================================================
import "dotenv/config";
import { ENGINE_SCHEMAS, type Engine } from "@eduplay/schemas";
import { connectDb } from "../src/lib/db.js";
import { GameModel } from "../src/models/index.js";
import { getProvider } from "./ai/index.js";

// Hardcoded example target for the skeleton. Real seeding would iterate over
// subtopics loaded from the DB / a content plan.
const EXAMPLE = {
  subtopicId: "000000000000000000000000",
  engine: "code-assembler" as Engine,
  quality: "bulk" as const,
  prompt:
    "Generate a beginner 'code-assembler' HTML exercise: a few shuffled " +
    "lines forming a valid <ul> list, plus the correctOrder of their ids. " +
    "Return JSON matching the code-assembler content schema.",
};

const MAX_RETRIES = 3;

async function generateValidated(
  engine: Engine,
  prompt: string,
  quality: "bulk" | "high",
): Promise<unknown> {
  const provider = getProvider();
  const schema = ENGINE_SCHEMAS[engine];
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const raw = await provider.generate(engine, prompt, { quality });
    const parsed = schema.safeParse(raw);
    if (parsed.success) return parsed.data;

    lastError = parsed.error;
    process.stderr.write(
      `Attempt ${attempt}/${MAX_RETRIES} failed Zod validation; retrying.\n`,
    );
    // Re-prompt with the validation error appended so the model can self-correct.
    prompt = `${prompt}\n\nPrevious attempt was invalid: ${JSON.stringify(
      parsed.error.issues,
    )}\nReturn corrected JSON.`;
  }
  throw new Error(
    `Failed to generate valid ${engine} content after ${MAX_RETRIES} attempts: ${String(lastError)}`,
  );
}

async function main() {
  await connectDb();

  const contentJson = await generateValidated(
    EXAMPLE.engine,
    EXAMPLE.prompt,
    EXAMPLE.quality,
  );

  const game = await GameModel.create({
    subtopicId: EXAMPLE.subtopicId,
    engine: EXAMPLE.engine,
    contentJson,
  });

  process.stdout.write(`Seeded Game ${game._id} (${EXAMPLE.engine}).\n`);
  process.exit(0);
}

main().catch((err) => {
  process.stderr.write(`Seed failed: ${String(err)}\n`);
  process.exit(1);
});
