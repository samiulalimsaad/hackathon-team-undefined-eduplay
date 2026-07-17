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
- "correctPath" must start with "startNodeId", end with "endNodeId", and every
  consecutive pair in "correctPath" must correspond to an edge present in "edges".
- Include 2-4 decoy edges/branches that lead to dead ends or the wrong node, so
  more than one plausible route exists.
- Keep every "x" and "y" in [0, 1] and spread nodes so they don't overlap —
  a simple layered layout (increasing x per step/depth) works well.
- Use 5-8 nodes. Label nodes with short step or decision-state names relevant
  to the topic.
`;
