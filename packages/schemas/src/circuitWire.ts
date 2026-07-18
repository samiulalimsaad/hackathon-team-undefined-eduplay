import { z } from "zod";

/**
 * Circuit Wire — connect each component on the left to its matching output on
 * the right, like drawing wires on a circuit board. A racing/electronics
 * re-skin of match-connect: same data shape, circuit-themed content, and a
 * wire-lights-up payoff on submit. Content contract (FROZEN):
 * { left, right, solution } — a 1:1 bijection (each left wires to exactly
 * one right). The server re-derives correctness from the player's
 * submitted `connections` against `solution`.
 */

export const CircuitNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type CircuitNode = z.infer<typeof CircuitNodeSchema>;

export const CircuitConnectionSchema = z.object({
  leftId: z.string(),
  rightId: z.string(),
});
export type CircuitConnection = z.infer<typeof CircuitConnectionSchema>;

export const CircuitWireSchema = z.object({
  prompt: z.string().optional(),
  /** "Component" terminals (left column). */
  left: z.array(CircuitNodeSchema),
  /** "Output" terminals (right column). */
  right: z.array(CircuitNodeSchema),
  /** 1:1 bijection — each left wires to exactly one right. */
  solution: z.array(CircuitConnectionSchema),
});
export type CircuitWire = z.infer<typeof CircuitWireSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const CircuitWireResultSchema = z.object({
  connections: z.array(CircuitConnectionSchema),
});
export type CircuitWireResult = z.infer<typeof CircuitWireResultSchema>;
