import type { PathConnect } from "@eduplay/schemas";

/**
 * Post-generation structural check for path-connect content: the Zod schema
 * only checks shape (ids exist, correctPath edges are real). It can't check
 * whether the AI actually followed the "decoys must be as deep as the
 * correct path" instruction — an AI that ignores that instruction produces a
 * graph solvable by "avoid whatever dead-ends first" instead of by reading
 * content. This re-derives branch depth from the graph and rejects graphs
 * where fewer than 2 decoy branches are competitive with the correct path.
 *
 * Returns null when the graph passes, or a human-readable reason (fed back
 * into the re-prompt loop) when it doesn't.
 */
export function validatePathConnectTopology(content: PathConnect): string | null {
  const adjacency = new Map<string, Set<string>>();
  for (const edge of content.edges) {
    if (!adjacency.has(edge.from)) adjacency.set(edge.from, new Set());
    if (!adjacency.has(edge.to)) adjacency.set(edge.to, new Set());
    adjacency.get(edge.from)!.add(edge.to);
    adjacency.get(edge.to)!.add(edge.from);
  }

  // BFS shortest-hop depth from startNodeId to every reachable node.
  const depth = new Map<string, number>([[content.startNodeId, 0]]);
  const queue = [content.startNodeId];
  while (queue.length > 0) {
    const node = queue.shift()!;
    const d = depth.get(node)!;
    for (const next of adjacency.get(node) ?? []) {
      if (!depth.has(next)) {
        depth.set(next, d + 1);
        queue.push(next);
      }
    }
  }

  const correctDepth = content.correctPath.length - 1; // edges on the correct path
  const correctSet = new Set(content.correctPath);
  const minDecoyDepth = Math.max(0, correctDepth - 1);

  const deepDecoyCount = [...depth.entries()].filter(
    ([nodeId, d]) => !correctSet.has(nodeId) && d >= minDecoyDepth,
  ).length;

  if (deepDecoyCount < 2) {
    return (
      `Graph topology check failed: only ${deepDecoyCount} decoy branch(es) reach ` +
      `depth >= ${minDecoyDepth} from "${content.startNodeId}" (correct path has ` +
      `${correctDepth} hops). Need at least 2 decoy branches that go just as deep ` +
      `as the correct path before dead-ending, so a player can't win by simply ` +
      `avoiding whichever branch runs out first.`
    );
  }

  // Every node along the correct path (except the last) should offer a real
  // choice — at least 2 outgoing options — so the player faces a decision at
  // (almost) every step, not just once at the start.
  const weakJunctions = content.correctPath
    .slice(0, -1)
    .filter((nodeId) => (adjacency.get(nodeId)?.size ?? 0) < 2);

  if (weakJunctions.length > 0) {
    return (
      `Graph topology check failed: correct-path node(s) ${weakJunctions.join(", ")} ` +
      `have fewer than 2 outgoing edges. Every node on "correctPath" except the last ` +
      `must branch into at least 2 next nodes, so the player chooses between real ` +
      `options at each step instead of following a single linear chain.`
    );
  }

  return null;
}
