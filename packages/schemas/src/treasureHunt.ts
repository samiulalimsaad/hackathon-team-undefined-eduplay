import { z } from "zod";

/**
 * Treasure Hunt — read clues, tap the matching hotspot on a scene to reveal
 * each one, either in a required order or freely. Content contract (FROZEN):
 * { scene, clues, mode }. In "sequential" mode, `order` on each clue gives
 * the one correct find order; in "free" mode `order` is omitted and any find
 * order is acceptable. The server re-derives correctness from the player's
 * submitted `foundOrder` — `clue.order` (and, implicitly, the mapping from
 * clue id to hotspot) is never treated as a hint the client can see ahead of
 * finding it.
 */

export const TreasureSceneSchema = z.object({
  /** CSS `background` shorthand (color/gradient) the frontend renders directly — no real image asset pipeline yet. */
  background: z.string(),
  /** Short flavor label for the scene, e.g. "study room" (display only). */
  theme: z.string().optional(),
});
export type TreasureScene = z.infer<typeof TreasureSceneSchema>;

export const TreasureHotspotSchema = z.object({
  /** Percentage (0-100) from the scene's left edge. */
  x: z.number().min(0).max(100),
  /** Percentage (0-100) from the scene's top edge. */
  y: z.number().min(0).max(100),
});
export type TreasureHotspot = z.infer<typeof TreasureHotspotSchema>;

export const TreasureClueSchema = z.object({
  id: z.string(),
  /** The fact/text revealed once the player taps this clue's hotspot. */
  clueText: z.string(),
  hotspot: TreasureHotspotSchema,
  /** Required 1-based position in the find order — only set when mode is "sequential". */
  order: z.number().int().positive().optional(),
  /** Shown if the player asks for a hint before finding this clue. */
  hintText: z.string(),
});
export type TreasureClue = z.infer<typeof TreasureClueSchema>;

export const TreasureHuntSchema = z
  .object({
    prompt: z.string().min(1).optional(),
    scene: TreasureSceneSchema,
    clues: z.array(TreasureClueSchema).min(3).max(8),
    mode: z.enum(["sequential", "free"]),
  })
  .superRefine((val, ctx) => {
    if (val.mode === "sequential") {
      const orders = val.clues.map((c) => c.order);
      if (orders.some((o) => o === undefined)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["clues"],
          message: 'Every clue must have `order` set when mode is "sequential".',
        });
        return;
      }
      const sorted = [...(orders as number[])].sort((a, b) => a - b);
      const isPermutation = sorted.every((o, i) => o === i + 1);
      if (!isPermutation) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["clues"],
          message:
            'In "sequential" mode, `order` values must be exactly 1..clues.length with no gaps or duplicates.',
        });
      }
    } else if (val.clues.some((c) => c.order !== undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["clues"],
        message: '`order` must be omitted on every clue when mode is "free".',
      });
    }
  });
export type TreasureHunt = z.infer<typeof TreasureHuntSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const TreasureHuntResultSchema = z.object({
  /** Clue ids in the order the player found them. */
  foundOrder: z.array(z.string()),
  hintsUsed: z.number().int().nonnegative(),
  timeMs: z.number().int().nonnegative(),
});
export type TreasureHuntResult = z.infer<typeof TreasureHuntResultSchema>;
