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

/** Discriminated union of { engine, content } — the shape stored in games.contentJson. */
export const GameContentSchema = z.discriminatedUnion("engine", [
  z.object({ engine: z.literal("layout-match"), content: LayoutMatchSchema }),
  z.object({ engine: z.literal("code-assembler"), content: CodeAssemblerSchema }),
  z.object({ engine: z.literal("bug-hunter"), content: BugHunterSchema }),
]);
export type GameContent = z.infer<typeof GameContentSchema>;
