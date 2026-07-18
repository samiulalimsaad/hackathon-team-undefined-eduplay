import { z } from "zod";

/**
 * Path Connect — tap nodes in sequence to trace the correct path on a graph.
 * Content contract (FROZEN): { nodes, edges, startNodeId, endNodeId, correctPath }.
 * `edges` includes decoy branches so more than one route is plausible. The
 * server re-derives correctness by comparing the player's tapped node
 * sequence to `correctPath`.
 */

export const PathNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  /** Normalized 0-1 layout position so the frontend can place nodes on an SVG canvas. */
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});
export type PathNode = z.infer<typeof PathNodeSchema>;

export const PathEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
});
export type PathEdge = z.infer<typeof PathEdgeSchema>;

export const PathConnectSchema = z.object({
  prompt: z.string().min(1).optional(),
  nodes: z.array(PathNodeSchema).min(3).max(12),
  /** All plausible/traceable edges shown to the player (includes decoy branches). */
  edges: z.array(PathEdgeSchema).min(2),
  startNodeId: z.string(),
  endNodeId: z.string(),
  /** The one correct ordered path from start to end (3+ hops — no trivial 1-2 hop puzzles). */
  correctPath: z.array(z.string()).min(4),
});
export type PathConnect = z.infer<typeof PathConnectSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const PathConnectResultSchema = z.object({
  /** Node ids in the order the player tapped them, start to end. */
  path: z.array(z.string()).min(2),
});
export type PathConnectResult = z.infer<typeof PathConnectResultSchema>;
