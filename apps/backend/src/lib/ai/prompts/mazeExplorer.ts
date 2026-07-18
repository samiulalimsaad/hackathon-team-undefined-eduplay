import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the maze-explorer engine (navigate a grid maze from
 * start to end, optionally collecting bonus items).
 * Output must satisfy MazeExplorerSchema:
 *   { prompt?, grid: CellType[][], start:{x,y}, end:{x,y}, collectibles?:{x,y}[], moveLimit? }
 */
export const buildMazeExplorerPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep any text short.

Create a "maze-explorer" exercise: a small grid maze themed around the topic
above (this engine has no text on individual cells — theme only the "prompt"
instruction). Return ONLY JSON with this shape:
{
  "prompt": string,                                   // one-line instruction
  "grid": [ [ "wall" | "path" | "trap" | "collectible", ... ], ... ], // grid[y][x], rows top to bottom
  "start": { "x": number, "y": number },
  "end": { "x": number, "y": number },
  "collectibles": [ { "x": number, "y": number } ],    // optional bonus items, omit if none
  "moveLimit": number                                  // optional max moves, omit for unlimited
}

Rules:
- "grid" must be rectangular: every row has the exact same length as every
  other row (5-10 rows, 5-10 columns).
- "start" and "end" must both point at a "path" cell (never "wall") inside
  the grid bounds (0 <= x < row length, 0 <= y < number of rows).
- Every "collectible" coordinate must match a cell in "grid" whose type is
  exactly "collectible".
- There must be at least one route from "start" to "end" made only of
  "path"/"collectible"/"trap" cells connected orthogonally (up/down/left/
  right — no diagonal moves), never crossing a "wall" cell.
- Include 1-3 "trap" cells off the main route as risk/reward decoys — do not
  put a "trap" cell on the only viable route to "end".
- If "collectibles" is present, at least one collectible must be reachable
  without lengthening the shortest start->end route by more than 4 extra
  moves, so a player can detour for it without running out of a reasonable
  "moveLimit".
- Set "moveLimit" to roughly 1.5x the length of the shortest start->end
  route (in cell-to-cell steps), rounded up, so the maze is beatable but not
  trivial.
`;
