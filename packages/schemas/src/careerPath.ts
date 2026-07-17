import { z } from "zod";

/**
 * A saved "Career Path": a user-named tree of career items, each with
 * chosen subtopics (optionally AI-suggested, with a short rationale).
 * Create/Update use full-replace semantics — the wizard always resubmits
 * the whole tree, so there is no partial-patch merge logic.
 */

export const CareerSubtopicSchema = z.object({
  id: z.string(),
  name: z.string(),
  rationale: z.string().optional(),
  aiGenerated: z.boolean().default(false),
});
export type CareerPathSubtopic = z.infer<typeof CareerSubtopicSchema>;

export const CareerItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  aiGenerated: z.boolean().default(false),
  subtopics: z.array(CareerSubtopicSchema).default([]),
});
export type CareerPathItem = z.infer<typeof CareerItemSchema>;

export const CareerPathSchema = z.object({
  id: z.string(),
  title: z.string(),
  items: z.array(CareerItemSchema).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type CareerPath = z.infer<typeof CareerPathSchema>;

const CareerPathItemInputSchema = z.object({
  name: z.string().min(1),
  aiGenerated: z.boolean().default(false),
  subtopics: z
    .array(
      z.object({
        name: z.string().min(1),
        rationale: z.string().optional(),
        aiGenerated: z.boolean().default(false),
      }),
    )
    .default([]),
});

export const CareerPathCreateSchema = z.object({
  title: z.string().min(1).max(120),
  items: z.array(CareerPathItemInputSchema).min(1),
});
export type CareerPathCreate = z.infer<typeof CareerPathCreateSchema>;

export const CareerPathUpdateSchema = CareerPathCreateSchema;
export type CareerPathUpdate = z.infer<typeof CareerPathUpdateSchema>;
