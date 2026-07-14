import { z } from "zod";
import { CategorySchema } from "./engine.js";

/**
 * User preferences — captured once at onboarding (persisted, editable in
 * settings) and optionally overridden per-play. Feed the AI content generator
 * so each user gets personalized games. Every field has a default so a fresh
 * user (or a partial override) always parses to a complete, usable object.
 */

export const DifficultySchema = z.enum(["easy", "medium", "hard"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const PreferencesSchema = z.object({
  /** Kinds of games the user enjoys — mapped to engines by `selectEngine`. */
  preferredCategories: z.array(CategorySchema).default([]),
  /** Topic ids/slugs the user is interested in (free-form hints for the AI). */
  topicInterests: z.array(z.string()).default([]),
  /** Subtopic ids/names the user is interested in. */
  subtopicInterests: z.array(z.string()).default([]),
  difficulty: DifficultySchema.default("easy"),
  /**
   * Forward-compat bag of arbitrary AI hints. New prompt strategies can read
   * keys here without a schema migration — the extensibility seam.
   */
  hints: z.record(z.string(), z.unknown()).default({}),
});
export type Preferences = z.infer<typeof PreferencesSchema>;

/**
 * Per-play override — every field optional and WITHOUT defaults, so an omitted
 * field stays `undefined` and is merged as "keep the saved value". (Using
 * `PreferencesSchema.partial()` would keep the field `.default()`s and clobber
 * saved prefs with empty values.)
 */
export const PreferencesOverrideSchema = z.object({
  preferredCategories: z.array(CategorySchema).optional(),
  topicInterests: z.array(z.string()).optional(),
  subtopicInterests: z.array(z.string()).optional(),
  difficulty: DifficultySchema.optional(),
  hints: z.record(z.string(), z.unknown()).optional(),
});
export type PreferencesOverride = z.infer<typeof PreferencesOverrideSchema>;
