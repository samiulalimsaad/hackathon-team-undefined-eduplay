import { z } from "zod";

/**
 * Swap Pairs — click-to-swap grid puzzle (no drag).
 * Content contract (FROZEN): { tiles, correctOrder }.
 * Tiles are presented in a scrambled starting order (array index = starting
 * position). The player clicks two tiles to swap their positions, repeating
 * until every tile sits at its correct index. The server re-derives
 * correctness by comparing the submitted final order to `correctOrder`.
 */

export const SwapTileSchema = z.object({
  id: z.string(),
  content: z.string(),
});
export type SwapTile = z.infer<typeof SwapTileSchema>;

export const SwapPairsSchema = z.object({
  prompt: z.string().optional(),
  /** Tiles in their SCRAMBLED starting order. */
  tiles: z.array(SwapTileSchema).min(5).max(12),
  /** correctOrder[i] = tile id that belongs at position i when solved. */
  correctOrder: z.array(z.string()).min(5),
});
export type SwapPairs = z.infer<typeof SwapPairsSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const SwapPairsResultSchema = z.object({
  /** Tile ids in final position order after all the player's swaps. */
  finalOrder: z.array(z.string()).min(5),
});
export type SwapPairsResult = z.infer<typeof SwapPairsResultSchema>;
