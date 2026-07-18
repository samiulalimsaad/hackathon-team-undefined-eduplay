import { z } from "zod";

/**
 * Layout Match — CSS Flexbox engine.
 * Content contract (FROZEN): { boxes, target, allowedProps, solution }.
 * The engine renders `boxes` inside a flex container; the player sets flex
 * properties (constrained by `allowedProps`) to match `target`. The server
 * re-derives correctness by comparing the player's chosen style to `solution`.
 */

/** Flexbox container properties this engine understands. */
export const FlexPropSchema = z.enum([
  "flexDirection",
  "justifyContent",
  "alignItems",
  "flexWrap",
  "gap",
]);
export type FlexProp = z.infer<typeof FlexPropSchema>;

/** A CSS style map keyed by the flex props (partial — not every prop required).
 * NOTE: zod 4's `z.record(enum, …)` requires ALL keys; use `partialRecord`. */
export const LayoutStyleSchema = z.partialRecord(FlexPropSchema, z.string());
export type LayoutStyle = z.infer<typeof LayoutStyleSchema>;

/** One box rendered inside the flex container. */
export const LayoutBoxSchema = z.object({
  id: z.string(),
  label: z.string().optional(),
  /** Engine decides how to interpret (tailwind class or hex). */
  color: z.string().optional(),
});
export type LayoutBox = z.infer<typeof LayoutBoxSchema>;

/** A property the player is allowed to change, plus its selectable values. */
export const AllowedPropSchema = z.object({
  prop: FlexPropSchema,
  values: z.array(z.string()).min(1).max(4),
});
export type AllowedProp = z.infer<typeof AllowedPropSchema>;

export const LayoutMatchSchema = z.object({
  prompt: z.string().optional(),
  boxes: z.array(LayoutBoxSchema).min(1).max(4),
  /** The goal layout: the flex style that produces the target visual. */
  target: z.object({
    style: LayoutStyleSchema,
  }),
  /** Which props the player may set, and the values offered for each. */
  allowedProps: z.array(AllowedPropSchema).min(1).max(3),
  /** Correct prop->value map the player's choice must match to win. */
  solution: LayoutStyleSchema,
});
export type LayoutMatch = z.infer<typeof LayoutMatchSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const LayoutMatchResultSchema = z.object({
  chosen: LayoutStyleSchema,
});
export type LayoutMatchResult = z.infer<typeof LayoutMatchResultSchema>;
