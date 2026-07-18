import { z } from "zod";

/**
 * Sort & Categorize — drag items into labeled buckets (category: puzzle / logic).
 * Content contract: { prompt?, categories, items }. The engine renders `categories`
 * as drop buckets and `items` as draggable chips; the player assigns each item to a
 * bucket. The server compares submitted placements against each item's `categoryId`
 * — the answer key never revealed as a separate field, but present on `items` the
 * same way `match-connect`'s `solution` and `code-assembler`'s `correctOrder` are.
 */

/** A labelled drop bucket. */
export const CategoryBucketSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type CategoryBucket = z.infer<typeof CategoryBucketSchema>;

/** A draggable item with its correct bucket id. */
export const SortItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  categoryId: z.string(),
});
export type SortItem = z.infer<typeof SortItemSchema>;

export const SortCategorizeSchema = z.object({
  prompt: z.string().optional(),
  categories: z.array(CategoryBucketSchema).min(2).max(5),
  items: z.array(SortItemSchema).min(4),
});
export type SortCategorize = z.infer<typeof SortCategorizeSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const SortCategorizeResultSchema = z
  .object({
    placements: z.array(
      z.object({ itemId: z.string(), categoryId: z.string() }),
    ),
  })
  .refine(
    (val) =>
      new Set(val.placements.map((p) => p.itemId)).size === val.placements.length,
    { message: "Duplicate itemId in placements", path: ["placements"] },
  );
export type SortCategorizeResult = z.infer<typeof SortCategorizeResultSchema>;
