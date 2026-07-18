import { z } from "zod";

/**
 * Maze Explorer — walk a grid maze from `start` to `end`, optionally
 * collecting bonus items along the way. Content contract (FROZEN):
 * { grid, start, end, collectibles?, moveLimit? }. `grid[y][x]` is row-major
 * (rows top to bottom, each row left to right); rows are enforced to be the
 * same length by the prompt instruction, not a Zod refinement — same
 * precedent as match-connect's left/right/solution bijection. The server
 * re-derives correctness from the player's submitted `path` (must end at
 * `end`, within `moveLimit` when set).
 */

export const MazeCellTypeSchema = z.enum(["wall", "path", "trap", "collectible"]);
export type MazeCellType = z.infer<typeof MazeCellTypeSchema>;

export const MazePointSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
});
export type MazePoint = z.infer<typeof MazePointSchema>;

export const MazeExplorerSchema = z.object({
  prompt: z.string().optional(),
  /** grid[y][x] — rows top to bottom, each row left to right. All rows must be the same length. */
  grid: z.array(z.array(MazeCellTypeSchema)).min(4).max(15),
  start: MazePointSchema,
  end: MazePointSchema,
  /** Optional bonus collectible cell coordinates — each must match a "collectible" cell in `grid`. */
  collectibles: z.array(MazePointSchema).optional(),
  /** Max moves allowed before the attempt fails; omit for unlimited. */
  moveLimit: z.number().int().positive().optional(),
});
export type MazeExplorer = z.infer<typeof MazeExplorerSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const MazeExplorerResultSchema = z.object({
  /** Cell coordinates visited in order, start to end (inclusive). */
  path: z.array(MazePointSchema).min(1),
  movesUsed: z.number().int().nonnegative(),
  /** Collectibles gathered, encoded as "x,y" strings matching `collectibles` entries. */
  collectiblesGathered: z.array(z.string()),
});
export type MazeExplorerResult = z.infer<typeof MazeExplorerResultSchema>;
