import { z } from "zod";
import { LayoutMatchSchema } from "./layoutMatch.js";
import { CodeAssemblerSchema } from "./codeAssembler.js";
import { BugHunterSchema } from "./bugHunter.js";

/**
 * Engine registry — FROZEN. Each engine is a fixed frontend template; content
 * is AI-generated JSON validated by the engine's Zod schema. Adding content =
 * inserting a new JSON doc, never touching engine code.
 */
export const ENGINES = ["layout-match", "code-assembler", "bug-hunter"] as const;
export type Engine = (typeof ENGINES)[number];
export const EngineSchema = z.enum(ENGINES);

/** Map engine -> its content Zod schema. Used by the seed script (validate
 * before insert) and the frontend (validate before render), single source. */
export const ENGINE_SCHEMAS = {
  "layout-match": LayoutMatchSchema,
  "code-assembler": CodeAssemblerSchema,
  "bug-hunter": BugHunterSchema,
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
  "code-assembler": ["puzzle", "logic"],
  "bug-hunter": ["logic", "action"],
} as const;

/** Discriminated union of { engine, content } — the shape stored in games.contentJson. */
export const GameContentSchema = z.discriminatedUnion("engine", [
  z.object({ engine: z.literal("layout-match"), content: LayoutMatchSchema }),
  z.object({ engine: z.literal("code-assembler"), content: CodeAssemblerSchema }),
  z.object({ engine: z.literal("bug-hunter"), content: BugHunterSchema }),
]);
export type GameContent = z.infer<typeof GameContentSchema>;
