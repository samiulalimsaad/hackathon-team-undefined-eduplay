import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the path-connect engine (tap nodes to trace a graph path).
 * Output must satisfy PathConnectSchema:
 *   { prompt?, nodes[{id,label,x,y}], edges[{from,to}], startNodeId, endNodeId, correctPath }
 */
export const buildPathConnectPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "path-connect" exercise: a small node graph (e.g. representing a
control-flow or logic decision process) with one correct path from a start
node to an end node, plus a few decoy branches. Return ONLY JSON with this
shape:
{
  "prompt": string,                                     // one-line instruction
  "nodes": [ { "id": string, "label": string, "x": number, "y": number } ], // x,y in [0,1]
  "edges": [ { "from": string, "to": string } ],         // includes decoy branches
  "startNodeId": string,
  "endNodeId": string,
  "correctPath": [ string ]                              // ordered node ids, start -> end
}

Rules:
- "startNodeId" and "endNodeId" must both exist in "nodes".
- "correctPath" must start with "startNodeId", end with "endNodeId", every
  consecutive pair in "correctPath" must correspond to an edge present in
  "edges", and "correctPath" must have at least 4 node ids (3+ hops) — no
  trivial 1-2 hop puzzles.
- Include at least 2 decoy branches that are just as long as the correct
  path (same number of hops) before they dead-end or reach the wrong node.
  A decoy that dead-ends after 1-2 hops is too easy to spot — every decoy
  branch must look just as promising as the correct path for as long as
  possible, so the player must read node labels/content to tell them apart,
  not just avoid whatever branch runs out first.
- EVERY node on "correctPath" except the last one must have at least 2
  outgoing edges (to at least 2 different next nodes), so the player faces a
  real multi-option choice at each step of the path, not just once at the
  start. Do not build a single mostly-linear chain with only one branch
  point — branch again at (almost) every node.
- Keep every "x" and "y" in [0, 1] and spread nodes so they don't overlap.
  Vary the layout — do NOT lay nodes out in a simple left-to-right/increasing-x
  order by depth; mix directions (branches may cross, double back, or share
  similar x/y ranges) so position never hints at which branch is correct.
- Use 8-12 nodes (more nodes are needed to support branching at every step).
  Label nodes with short step or decision-state names relevant to the topic —
  labels are the only reliable signal, so make correct-path labels and decoy
  labels equally plausible-sounding (don't make wrong answers obviously
  wrong from the label alone).
`;
