import { z } from "zod";
import { LayoutMatchSchema } from "./layoutMatch.js";
import { CodeAssemblerSchema } from "./codeAssembler.js";
import { BugHunterSchema } from "./bugHunter.js";
import { MemoryMatchSchema } from "./memoryMatch.js";
import { MatchConnectSchema } from "./matchConnect.js";
import { SequenceSortSchema } from "./sequenceSort.js";
import { SwapPairsSchema } from "./swapPairs.js";
import { FillTheBlankSchema } from "./fillTheBlank.js";
import { JigsawAssemblySchema } from "./jigsawAssembly.js";
import { PathConnectSchema } from "./pathConnect.js";
import { SequenceBuilderSchema } from "./sequenceBuilder.js";
import { SortCategorizeSchema } from "./sortCategorize.js";

/**
 * Engine registry — each engine is a fixed frontend template; content is
 * AI-generated JSON validated by the engine's Zod schema. Adding content =
 * inserting a new JSON doc, never touching engine code.
 *
 * Adding a NEW engine is a data-driven, 6-seam operation (nothing else changes):
 *   1. a content+result schema file in this package,
 *   2. register it below (ENGINES, ENGINE_SCHEMAS, ENGINE_CATEGORIES) and in the
 *      envelope union (envelope.ts),
 *   3. a server scoring case (apps/backend/src/lib/scoring.ts),
 *   4. a prompt builder (apps/backend/src/lib/ai/prompts/*),
 *   5. a React component (apps/frontend/src/components/games/*),
 *   6. an EngineRenderer case (apps/frontend/src/components/games/EngineRenderer.tsx).
 */
export const ENGINES = [
  "layout-match",
  "code-assembler",
  "bug-hunter",
  "memory-match",
  "match-connect",
  "sequence-builder",
  "sort-categorize",
  "sequence-sort",
  "swap-pairs",
  "fill-the-blank",
  "jigsaw-assembly",
  "path-connect",
] as const;
export type Engine = (typeof ENGINES)[number];
export const EngineSchema = z.enum(ENGINES);

/** Engine metadata for UI display — name, description, and emoji icon. */
export const ENGINE_META: Record<Engine, { name: string; description: string; icon: string }> = {
  "layout-match": {
    name: "Layout Match",
    description: "Set CSS flex properties to match a target layout",
    icon: "📐",
  },
  "code-assembler": {
    name: "Code Assembler",
    description: "Drag and drop shuffled code lines into the correct order",
    icon: "🧩",
  },
  "bug-hunter": {
    name: "Bug Hunter",
    description: "Find and click the broken line of code",
    icon: "🐛",
  },
  "memory-match": {
    name: "Memory Match",
    description: "Flip cards to find matching concept pairs",
    icon: "🧠",
  },
  "match-connect": {
    name: "Match Connect",
    description: "Link items between two columns by clicking pairs",
    icon: "🔗",
  },
  "sequence-builder": {
    name: "Sequence Builder",
    description: "Reorder shuffled steps to match how the code actually runs",
    icon: "🔢",
  },
  "sort-categorize": {
    name: "Sort & Categorize",
    description: "Drag items into the correct category bucket",
    icon: "🗂️",
  },
  "sequence-sort": {
    name: "Sequence Sort",
    description: "Drag shuffled steps into order on the conveyor belt",
    icon: "🎢",
  },
  "swap-pairs": {
    name: "Swap Pairs",
    description: "Click two tiles to swap them until the grid is solved",
    icon: "🔀",
  },
  "fill-the-blank": {
    name: "Fill the Blank",
    description: "Drag the correct word or code token into each blank",
    icon: "📝",
  },
  "jigsaw-assembly": {
    name: "Jigsaw Assembly",
    description: "Drag each piece from the tray onto its matching slot",
    icon: "🧷",
  },
  "path-connect": {
    name: "Path Connect",
    description: "Tap nodes in sequence to trace the correct path",
    icon: "🕸️",
  },
};

/** Map engine -> its content Zod schema. Used by the seed script (validate
 * before insert) and the frontend (validate before render), single source. */
export const ENGINE_SCHEMAS = {
  "layout-match": LayoutMatchSchema,
  "code-assembler": CodeAssemblerSchema,
  "bug-hunter": BugHunterSchema,
  "memory-match": MemoryMatchSchema,
  "match-connect": MatchConnectSchema,
  "sequence-builder": SequenceBuilderSchema,
  "sort-categorize": SortCategorizeSchema,
  "sequence-sort": SequenceSortSchema,
  "swap-pairs": SwapPairsSchema,
  "fill-the-blank": FillTheBlankSchema,
  "jigsaw-assembly": JigsawAssemblySchema,
  "path-connect": PathConnectSchema,
} as const;

/**
 * Category taxonomy — a layer ABOVE engines. Each engine belongs to one or more
 * player-facing categories (the kinds of games a user says they enjoy). User
 * preferences pick categories; `selectEngine` maps those to a concrete engine.
 * Additive metadata only — the frozen engine contract is untouched. Adding a
 * category = extend CATEGORIES + tag engines in ENGINE_CATEGORIES.
 */
export const CATEGORIES = [
  "puzzle",
  "action",
  "card",
  "memory",
  "logic",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const CategorySchema = z.enum(CATEGORIES);

/** Engine -> the categories it satisfies. Drives preference-based selection. */
export const ENGINE_CATEGORIES: Record<Engine, readonly Category[]> = {
  "layout-match": ["puzzle", "logic"],
  "code-assembler": ["puzzle", "logic", "card"],
  "bug-hunter": ["logic", "action"],
  "memory-match": ["memory", "card"],
  "match-connect": ["puzzle", "logic", "card"],
  "sequence-builder": ["logic", "puzzle", "card", "memory"],
  "sort-categorize": ["puzzle", "logic", "action", "memory"],
  "sequence-sort": ["puzzle", "logic", "action"],
  "swap-pairs": ["puzzle", "logic", "card"],
  "fill-the-blank": ["puzzle", "logic", "memory"],
  "jigsaw-assembly": ["puzzle", "logic", "action"],
  "path-connect": ["puzzle", "logic", "action", "memory"],
} as const;

/** Discriminated union of { engine, content } — the inner core wrapped by the
 * universal envelope (see envelope.ts) and stored in game content. */
export const GameContentSchema = z.discriminatedUnion("engine", [
  z.object({ engine: z.literal("layout-match"), content: LayoutMatchSchema }),
  z.object({ engine: z.literal("code-assembler"), content: CodeAssemblerSchema }),
  z.object({ engine: z.literal("bug-hunter"), content: BugHunterSchema }),
  z.object({ engine: z.literal("memory-match"), content: MemoryMatchSchema }),
  z.object({ engine: z.literal("match-connect"), content: MatchConnectSchema }),
  z.object({ engine: z.literal("sequence-builder"), content: SequenceBuilderSchema }),
  z.object({ engine: z.literal("sort-categorize"), content: SortCategorizeSchema }),
  z.object({ engine: z.literal("sequence-sort"), content: SequenceSortSchema }),
  z.object({ engine: z.literal("swap-pairs"), content: SwapPairsSchema }),
  z.object({ engine: z.literal("fill-the-blank"), content: FillTheBlankSchema }),
  z.object({ engine: z.literal("jigsaw-assembly"), content: JigsawAssemblySchema }),
  z.object({ engine: z.literal("path-connect"), content: PathConnectSchema }),
]);
export type GameContent = z.infer<typeof GameContentSchema>;
