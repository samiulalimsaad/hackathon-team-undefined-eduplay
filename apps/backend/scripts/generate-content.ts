// ============================================================================
// OFFLINE SEED SCRIPT — never imported by the server; never runs at request
// time. Generates game content via the AI provider seam, validates it against
// the frozen engine schema, wraps it in a universal envelope, and inserts the
// metadata/content split (GameMetadata -> GameContent). Run with `pnpm db:seed`.
// ============================================================================
import "dotenv/config";
import { makeEnvelope, type Engine } from "@eduplay/schemas";
import { connectDb } from "../src/lib/db.js";
import { GameMetadataModel, GameContentModel } from "../src/models/index.js";
import { generateValidated } from "../src/lib/ai/generateValidated.js";
import { env } from "../src/lib/env.js";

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
  const content = await generateValidated(
    EXAMPLE.engine,
    EXAMPLE.prompt,
    EXAMPLE.quality,
    3,
  );

  // Wrap validated inner content in a universal envelope, then store the split.
  const envelope = makeEnvelope(EXAMPLE.engine, content, {
    rewards: { xp: 10 },
    localization: { language: "en" },
  });
  const contentDoc = await GameContentModel.create({ envelopeJson: envelope });
  const meta = await GameMetadataModel.create({
    title: `Example ${EXAMPLE.engine} game`,
    slug: `example-${EXAMPLE.engine}-${Date.now()}`,
    engine: EXAMPLE.engine,
    subtopicId: EXAMPLE.subtopicId,
    status: "draft",
    schemaVersion: envelope.schemaVersion,
    aiModel: env.AI_PROVIDER,
    contentRef: contentDoc._id,
  });

  process.stdout.write(`Seeded GameMetadata ${meta._id} (${EXAMPLE.engine}).\n`);
  process.exit(0);
}

main().catch((err) => {
  process.stderr.write(`Seed failed: ${String(err)}\n`);
  process.exit(1);
});
