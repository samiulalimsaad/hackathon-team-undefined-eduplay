import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the maze-explorer engine. The maze's CELLS carry the
 * educational payload — every non-wall cell is labeled with a step, region, or
 * component of the topic, so walking the path is literally walking the concept.
 * Output must satisfy MazeExplorerSchema:
 *   { prompt?, grid: CellType[][], cellLabels: string[][], start:{x,y}, end:{x,y},
 *     collectibles?:{x,y}[], moveLimit?: number }
 */
export const buildMazeExplorerPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

Create a "maze-explorer" exercise for the subtopic above. The grid is a
SPATIAL MAP of the topic itself — the player walks the concept by stepping on
labeled cells. Every non-wall cell MUST carry a short topic label (1-3 words)
in "cellLabels"; the labels along the shortest start->end path should form a
coherent sequence that mirrors the real-world order of steps/regions for the
concept. The "end" cell is the final stage (the concept's output/completion).

Return ONLY JSON with this shape:
{
  "prompt": string,                                       // one-line instruction
  "grid": [ [ "wall" | "path" | "trap" | "collectible", ... ], ... ], // grid[y][x]
  "cellLabels": [ [ string, ... ], ... ],                  // same shape as grid; "" for walls
  "start": { "x": number, "y": number },
  "end": { "x": number, "y": number },
  "collectibles": [ { "x": number, "y": number } ],        // optional bonus items, omit if none
  "moveLimit": number                                      // optional max moves, omit for unlimited
}

WORKED EXAMPLE — JS Event Loop (your subtopic may be different, but follow the
same shape):
{
  "prompt": "Walk the JS Event Loop from Sync Code to Render, grabbing the Microtask star if you can.",
  "grid": [
    ["path",     "path",     "wall"],
    ["wall",     "path",     "path"],
    ["collectible","path",   "path"],
    ["wall",     "path",     "wall"],
    ["path",     "path",     "path"]
  ],
  "cellLabels": [
    ["Sync",       "Web API",  ""],
    ["",           "Promise",  "Microtask"],
    ["Microtask",  "Microtask","Event Loop"],
    ["",           "Callback", ""],
    ["setTimeout", "Callback", "Render"]
  ],
  "start": { "x": 0, "y": 0 },
  "end":   { "x": 2, "y": 4 },
  "collectibles": [ { "x": 0, "y": 2 } ],
  "moveLimit": 9
}
Notice how a player walking start (Sync) -> Web API -> Promise -> Microtask ->
Event Loop -> Callback -> Render learns the actual order of the JS event loop.

Rules:
- "grid" must be rectangular: every row has the exact same length as every
  other row (5-10 rows, 5-10 columns). "cellLabels" MUST have the same shape.
- "start" and "end" must both point at a non-wall cell inside grid bounds.
  Labels on "start" and "end" cells name the first and last stages of the topic.
- Every "collectible" coordinate must match a cell in "grid" whose type is
  exactly "collectible". A collectible label is usually a bonus concept
  (e.g. a side component the topic also involves).
- There must be at least one route from "start" to "end" made only of
  non-wall cells (path/collectible/trap) connected orthogonally (up/down/
  left/right — no diagonal moves).
- Every non-wall cell MUST have a non-empty "cellLabels" entry naming a step,
  region, or component of the topic. Wall cells have "" in "cellLabels".
- The labels along the shortest start->end path should form a coherent
  sequence that mirrors the real order of the topic's steps/regions
  (input -> processing -> output, or step 1 -> step 2 -> ... -> step N).
- Off the main path, you may add "trap" cells as red-herring distractions —
  they are still labeled with a real but wrong-order concept (e.g. for the
  event loop: "Blocking I/O" or "Sync XHR" as a trap, NOT on the main path).
  Do NOT put a trap on the only viable route to "end".
- If "collectibles" is present, at least one collectible must be reachable
  without lengthening the shortest start->end route by more than 4 extra
  moves, so a player can detour for it without running out of "moveLimit".
- Set "moveLimit" to roughly 1.5x the length of the shortest start->end route
  (in cell-to-cell steps), rounded up, so the maze is beatable but not trivial.
- Keep every "cellLabels" entry to 1-3 short words so it fits on a small
  square button (e.g. "Sync", "Web API", "Microtask", "Render"). If a
  concept has no short name, use an obvious abbreviation.
`;
