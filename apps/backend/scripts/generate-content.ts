// ============================================================================
// OFFLINE SEED SCRIPT — never imported by the server; never runs at request
// time. Generates game content via the AI provider seam, validates it against
// the frozen engine schema, and inserts a Game doc. Run with `pnpm db:seed`.
// ============================================================================
import "dotenv/config";
import { type Engine } from "@eduplay/schemas";
import { connectDb } from "../src/lib/db.js";
import { GameModel } from "../src/models/index.js";
import { generateValidated } from "../src/lib/ai/generateValidated.js";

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

async function main() {
  await connectDb();

  // Offline seed can afford more retries than the runtime play path.
  const contentJson = await generateValidated(
    EXAMPLE.engine,
    EXAMPLE.prompt,
    EXAMPLE.quality,
    3,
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
