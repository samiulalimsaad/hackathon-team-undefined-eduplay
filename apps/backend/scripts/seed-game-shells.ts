// ============================================================================
// GAME SHELLS SEED — Inserts all 15 game engine definitions into the GameShell
// collection. Run with `pnpm db:seed:game-shells` or call seedGameShells().
// ============================================================================
import "dotenv/config";
import { connectDb } from "../src/lib/db.js";
import { GameShellModel } from "../src/models/index.js";

const GAME_SHELLS = [
  {
    engineId: "layout-match",
    name: "Layout Match",
    description: "Set CSS flex properties to match a target layout",
    icon: "📐",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "code-assembler",
    name: "Code Assembler",
    description: "Drag and drop shuffled code lines into the correct order",
    icon: "🧩",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "bug-hunter",
    name: "Bug Hunter",
    description: "Find and click the broken line of code",
    icon: "🐛",
    categories: ["logic", "action"],
    active: true,
  },
  {
    engineId: "memory-match",
    name: "Memory Match",
    description: "Flip cards to find matching concept pairs",
    icon: "🧠",
    categories: ["memory", "card"],
    active: true,
  },
  {
    engineId: "match-connect",
    name: "Match Connect",
    description: "Link items between two columns by clicking pairs",
    icon: "🔗",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "sequence-builder",
    name: "Sequence Builder",
    description: "Reorder shuffled steps to match how the code actually runs",
    icon: "🔢",
    categories: ["logic", "puzzle"],
    active: true,
  },
  {
    engineId: "sort-categorize",
    name: "Sort & Categorize",
    description: "Drag items into the correct category bucket",
    icon: "🗂️",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "sequence-sort",
    name: "Sequence Sort",
    description: "Drag shuffled steps into order on the conveyor belt",
    icon: "🎢",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "swap-pairs",
    name: "Swap Pairs",
    description: "Click two tiles to swap them until the grid is solved",
    icon: "🔀",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "fill-the-blank",
    name: "Fill the Blank",
    description: "Drag the correct word or code token into each blank",
    icon: "📝",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "jigsaw-assembly",
    name: "Jigsaw Assembly",
    description: "Drag each piece from the tray onto its matching slot",
    icon: "🧷",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "path-connect",
    name: "Path Connect",
    description: "Tap nodes in sequence to trace the correct path",
    icon: "🕸️",
    categories: ["puzzle", "logic"],
    active: true,
  },
  {
    engineId: "treasure-hunt",
    name: "Treasure Hunt",
    description: "Tap hidden clues around the scene and solve the mystery",
    icon: "🗺️",
    categories: ["puzzle", "logic", "action"],
    active: true,
  },
  {
    engineId: "maze-explorer",
    name: "Maze Explorer",
    description: "Walk the maze from start to exit, dodging traps and grabbing bonus items",
    icon: "🧭",
    categories: ["action", "logic", "puzzle"],
    active: true,
  },
  {
    engineId: "hidden-object-challenge",
    name: "Hidden Object Challenge",
    description: "Spot every target object hidden among the decoys in the scene",
    icon: "🔍",
    categories: ["puzzle", "memory", "action"],
    active: true,
  },
];

export async function seedGameShells(): Promise<void> {
  await connectDb();

  for (const shell of GAME_SHELLS) {
    await GameShellModel.findOneAndUpdate(
      { engineId: shell.engineId },
      { $set: shell },
      { upsert: true, new: true },
    );
    console.log(`  ✓ ${shell.engineId}`);
  }

  console.log(`\nSeeded ${GAME_SHELLS.length} game shells.`);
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
