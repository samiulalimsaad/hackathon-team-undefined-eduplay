// ============================================================================
// GAME SHELLS SEED — Mirrors the engine registry (ENGINE_META +
// ENGINE_CATEGORIES from @eduplay/schemas) into the GameShell Mongo collection.
// Run with `pnpm db:seed:game-shells` or call seedGameShells().
//
// Source of truth: `packages/schemas/src/engine.ts` (ENGINE_META, ENGINE_CATEGORIES).
// The DB record is a thin "discovery" projection used by the AI selector and
// the UI — never duplicate engine logic here, just project what the UI/AI need.
//
// Adding a new engine = add to @eduplay/schemas + re-run this seed. No code in
// this file needs to change.
// ============================================================================
import "dotenv/config";
import { connectDb } from "../src/lib/db.js";
import { GameShellModel } from "../src/models/index.js";
import {
    ENGINES,
    ENGINE_META,
    ENGINE_CATEGORIES,
    type Engine,
} from "@eduplay/schemas";

/** Build a GameShell row from the schema's metadata. */
function shellFor(engine: Engine) {
    const meta = ENGINE_META[engine];
    return {
        engineId: engine,
        name: meta.name,
        description: meta.description,
        icon: meta.icon,
        categories: [...ENGINE_CATEGORIES[engine]],
    };
}

const GAME_SHELLS = ENGINES.map(shellFor);

export async function seedGameShells(): Promise<void> {
    await connectDb();

    let upserted = 0;
    for (const shell of GAME_SHELLS) {
        await GameShellModel.findOneAndUpdate(
            { engineId: shell.engineId },
            { $set: shell },
            { upsert: true, new: true },
        );
        console.log(`  ✓ ${shell.engineId}`);
        upserted += 1;
    }

    // Soft-deactivate any GameShell rows for engines that no longer exist in
    // the registry (e.g. after renaming or retiring an engine). The row stays
    // for analytics but won't be offered to users / AI selectors.
    const activeEngineIds = new Set(GAME_SHELLS.map((s) => s.engineId));
    const stale = await GameShellModel.updateMany(
        { engineId: { $nin: [...activeEngineIds] } },
        { $set: { active: false } },
    );
    if (stale.modifiedCount > 0) {
        console.log(
            `\n  · Deactivated ${stale.modifiedCount} stale shell(s) no longer in the registry.`,
        );
    }

    console.log(`\nSeeded ${upserted} game shells.`);
}

// Run directly: `tsx scripts/seed-game-shells.ts`
const isMain =
    process.argv[1]?.includes("seed-game-shells") ||
    process.argv[1]?.endsWith(".ts");

if (isMain) {
    seedGameShells()
        .then(() => process.exit(0))
        .catch((err) => {
            console.error(err);
            process.exit(1);
        });
}
