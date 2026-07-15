import { z } from "zod";

/**
 * Match & Connect — draw connections between two columns (category: puzzle / logic).
 * Content contract: { prompt?, left, right, solution }. The engine renders `left`
 * and `right` as two columns; the player links a left item to a right item. The
 * server compares the player's connection set to `solution` — `solution` is never
 * revealed to the client.
 */

/** A labelled node in either column. */
export const ConnectItemSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type ConnectItem = z.infer<typeof ConnectItemSchema>;

/** One correct link from a left node to a right node. */
export const ConnectionSchema = z.object({
  leftId: z.string(),
  rightId: z.string(),
});
export type Connection = z.infer<typeof ConnectionSchema>;

export const MatchConnectSchema = z.object({
  prompt: z.string().optional(),
  left: z.array(ConnectItemSchema).min(2),
  right: z.array(ConnectItemSchema).min(2),
  /** The correct set of left->right links the player must reproduce. */
  solution: z.array(ConnectionSchema).min(2),
});
export type MatchConnect = z.infer<typeof MatchConnectSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const MatchConnectResultSchema = z.object({
  connections: z.array(ConnectionSchema),
});
export type MatchConnectResult = z.infer<typeof MatchConnectResultSchema>;
