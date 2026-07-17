import { z } from "zod";

/**
 * AI-suggested career items/subtopics for the "Grow Career" wizard.
 * These are transient suggestion payloads — not persisted directly (see
 * careerPath.ts for the saved-entity shapes).
 */

export const CareerItemSuggestionSchema = z.object({
  name: z.string(),
});
export type CareerItemSuggestion = z.infer<typeof CareerItemSuggestionSchema>;

export const CareerItemSuggestionsResponseSchema = z.object({
  items: z.array(CareerItemSuggestionSchema).max(20),
});
export type CareerItemSuggestionsResponse = z.infer<
  typeof CareerItemSuggestionsResponseSchema
>;

export const CareerSubtopicSuggestionSchema = z.object({
  name: z.string(),
  rationale: z.string(),
});
export type CareerSubtopicSuggestion = z.infer<
  typeof CareerSubtopicSuggestionSchema
>;

export const CareerSubtopicSuggestionsResponseSchema = z.object({
  subtopics: z.array(CareerSubtopicSuggestionSchema).max(20),
});
export type CareerSubtopicSuggestionsResponse = z.infer<
  typeof CareerSubtopicSuggestionsResponseSchema
>;
