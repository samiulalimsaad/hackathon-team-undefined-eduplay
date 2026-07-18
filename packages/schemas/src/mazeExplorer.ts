import { z } from "zod";

/**
 * Maze Explorer — walk a grid maze from `start` to `end`, optionally
 * collecting bonus items along the way. Content contract (FROZEN):
 * { grid, cellLabels, start, end, collectibles?, moveLimit? }. `grid[y][x]`
 * is row-major (rows top to bottom, each row left to right). `cellLabels`
 * is parallel to `grid` and carries the per-cell topic text the shell
 * renders — the maze's *actual* educational payload is the labels, not
 * the spatial layout. The AI is expected to make the labeled path mirror
 * the topic's real flow (e.g. for the JS Event Loop: "Sync Code" →
 * "Web API" → "Microtask Queue" → "Event Loop" → "Render"). The server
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

export const MazeExplorerSchema = z
  .object({
    prompt: z.string().optional(),
    /** grid[y][x] — rows top to bottom, each row left to right. All rows must be the same length. */
    grid: z.array(z.array(MazeCellTypeSchema)).min(4).max(15),
    /**
     * cellLabels[y][x] — per-cell topic text, parallel to `grid`. Same
     * dimensions as `grid` (enforced by refine). Wall cells may be "".
     * Every non-wall cell MUST carry a non-empty label so walking the maze
     * actually teaches the topic's steps/regions. Keep labels short (1-3
     * words) so they fit on a square button; the renderer truncates or
     * tooltips anything longer.
     */
    cellLabels: z.array(z.array(z.string())),
    start: MazePointSchema,
    end: MazePointSchema,
    /** Optional bonus collectible cell coordinates — each must match a "collectible" cell in `grid`. */
    collectibles: z.array(MazePointSchema).optional(),
    /** Max moves allowed before the attempt fails; omit for unlimited. */
    moveLimit: z.number().int().positive().optional(),
  })
  .refine(
    (m) =>
      m.cellLabels.length === m.grid.length &&
      m.cellLabels.every((row, y) => row.length === m.grid[y].length),
    { message: "cellLabels must have the same row/col dimensions as grid", path: ["cellLabels"] },
  )
  .refine(
    (m) => {
      for (let y = 0; y < m.grid.length; y++) {
        for (let x = 0; x < m.grid[y].length; x++) {
          if (m.grid[y][x] !== "wall") {
            const label = m.cellLabels[y]?.[x];
            if (!label || label.trim() === "") return false;
          }
        }
      }
      return true;
    },
    { message: "Every non-wall cell must carry a non-empty cellLabels entry", path: ["cellLabels"] },
  );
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
