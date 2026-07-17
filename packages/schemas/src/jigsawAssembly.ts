import { z } from "zod";

/**
 * Jigsaw Assembly — drag pieces from a tray onto labeled grid slots.
 * Content contract (FROZEN): { pieces, slots, columns? }.
 * `pieces` and `slots` form a bijection via `acceptsPieceId` (enforced by
 * prompt instruction, not Zod refinement — same precedent as match-connect's
 * left/right/solution bijection). The server re-derives correctness by
 * comparing the player's submitted placements to each slot's `acceptsPieceId`.
 */

export const JigsawPieceSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type JigsawPiece = z.infer<typeof JigsawPieceSchema>;

export const JigsawSlotSchema = z.object({
  id: z.string(),
  label: z.string().optional(),
  /** The one piece id that correctly belongs here. */
  acceptsPieceId: z.string(),
});
export type JigsawSlot = z.infer<typeof JigsawSlotSchema>;

export const JigsawAssemblySchema = z.object({
  prompt: z.string().optional(),
  /** Scattered tray, pre-shuffled order. */
  pieces: z.array(JigsawPieceSchema).min(5).max(9),
  slots: z.array(JigsawSlotSchema).min(5).max(9),
  /** Grid layout hint, default 3. */
  columns: z.number().int().min(2).max(4).optional(),
});
export type JigsawAssembly = z.infer<typeof JigsawAssemblySchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const JigsawAssemblyResultSchema = z.object({
  /** slotId -> pieceId placed by the player. Slots left empty are omitted. */
  placements: z.record(z.string(), z.string()),
});
export type JigsawAssemblyResult = z.infer<typeof JigsawAssemblyResultSchema>;
