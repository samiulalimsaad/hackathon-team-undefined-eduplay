import {
  ENGINE_SCHEMAS,
  GameContentSchema,
  type Engine,
  type GameContent,
} from '@eduplay/schemas'
import type { z } from 'zod'

/**
 * Frontend half of the "same Zod schema validates in two places" rule: content
 * is validated HERE, before it is handed to an engine component. The backend
 * seeds/re-validates with the identical schemas from @eduplay/schemas.
 */

/** The inner content type for a given engine (e.g. LayoutMatch for "layout-match"). */
export type ContentFor<E extends Engine> = z.infer<(typeof ENGINE_SCHEMAS)[E]>

/**
 * Parse+validate the { engine, content } envelope stored in games.contentJson.
 * Throws (ZodError) on failure — callers can wrap in try/catch.
 */
export function validateGameContent(raw: unknown): GameContent {
  return GameContentSchema.parse(raw)
}

/**
 * Parse+validate the inner content for a specific engine and return it typed.
 * Throws (ZodError) on failure.
 */
export function parseContent<E extends Engine>(
  engine: E,
  raw: unknown,
): ContentFor<E> {
  // ENGINE_SCHEMAS[engine].parse is typed loosely across the union; the cast
  // narrows the result back to the concrete engine's content type.
  return ENGINE_SCHEMAS[engine].parse(raw) as ContentFor<E>
}

/** Discriminated, non-throwing variant for call sites that prefer a result object. */
export type ValidateResult<T> =
  | { success: true; data: T }
  | { success: false; error: z.ZodError }

export function validateContent<E extends Engine>(
  engine: E,
  raw: unknown,
): ValidateResult<ContentFor<E>> {
  const parsed = ENGINE_SCHEMAS[engine].safeParse(raw)
  if (parsed.success) {
    return { success: true, data: parsed.data as ContentFor<E> }
  }
  return { success: false, error: parsed.error }
}
