import { z } from "zod";

/**
 * Hidden Object Challenge — find every target object hidden in a scene by
 * clicking its bounding region. Content contract (FROZEN):
 * { scene, objects, targets }. `objects` may include extra non-target decoys
 * the player can click by mistake (counted as a misclick); `targets` is the
 * subset of `objects` ids the player must find. The server re-derives
 * correctness from the player's submitted `foundIds`.
 */

export const HIDDEN_OBJECT_THEMES = [
  "corkboard",
  "desk",
  "workshop",
  "shelf",
  "chalkboard",
] as const;
export type HiddenObjectTheme = (typeof HIDDEN_OBJECT_THEMES)[number];

export const HiddenObjectSceneSchema = z.object({
  /** CSS `background` shorthand (color/gradient) the frontend renders directly — no real image asset pipeline yet. */
  background: z.string(),
  /** Optional scene theme that drives the visual container style of objects. */
  theme: z.enum(HIDDEN_OBJECT_THEMES).optional(),
});
export type HiddenObjectScene = z.infer<typeof HiddenObjectSceneSchema>;

export const HiddenObjectBoundsSchema = z.object({
  /** Percentage top-left position (0-100) relative to the scene. */
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  /** Percentage size (0-100). */
  w: z.number().min(0).max(100),
  h: z.number().min(0).max(100),
});
export type HiddenObjectBounds = z.infer<typeof HiddenObjectBoundsSchema>;

export const HiddenObjectItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  bounds: HiddenObjectBoundsSchema,
});
export type HiddenObjectItem = z.infer<typeof HiddenObjectItemSchema>;

export const HiddenObjectChallengeSchema = z.object({
  prompt: z.string().optional(),
  scene: HiddenObjectSceneSchema,
  objects: z.array(HiddenObjectItemSchema).min(5).max(15),
  /** Object ids (subset of `objects`) the player must find to win. */
  targets: z.array(z.string()).min(3),
});
export type HiddenObjectChallenge = z.infer<typeof HiddenObjectChallengeSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const HiddenObjectChallengeResultSchema = z.object({
  foundIds: z.array(z.string()),
  misclicks: z.number().int().nonnegative(),
  timeMs: z.number().int().nonnegative(),
});
export type HiddenObjectChallengeResult = z.infer<typeof HiddenObjectChallengeResultSchema>;
