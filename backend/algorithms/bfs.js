/**
 * BFS — Find Nearest Building by Category
 *
 * Performs a breadth-first search from the source node, expanding hop by hop.
 * Returns the first (nearest in hops / weighted distance) building whose
 * category matches the requested type.
 *
 * Blocked roads are skipped during traversal.
 *
 * @param {import('./graph.js').Graph} graph
 * @param {string} source    – starting building name
 * @param {string} category  – target category (e.g. 'atm', 'canteen', 'medical')
 * @param {Map<string,object>} buildingMap – map of name → building document
 * @param {boolean} wheelchairOnly
 * @returns {{ building: object, path: string[], distance: number } | { error: string }}
 */
export function bfsNearest(graph, source, category, buildingMap, wheelchairOnly = false) {
  // ── Validation ────────────────────────────────────────────────────────────
  if (!graph.hasNode(source)) return { error: `Source building "${source}" not found.` };

  // ── BFS initialisation ────────────────────────────────────────────────────
  // Queue entries: { node, path, distance }
  const queue   = [{ node: source, path: [source], distance: 0 }];
  const visited = new Set([source]);

  // ── BFS traversal ─────────────────────────────────────────────────────────
  while (queue.length > 0) {
    const { node, path, distance } = queue.shift();

    // Check if the current node matches the requested category
    const building = buildingMap.get(node);
    if (building && building.category === category && node !== source) {
      return { building, path, distance: Math.round(distance) };
    }

    // Expand neighbours
    for (const edge of graph.getNeighbors(node)) {
      if (visited.has(edge.to))                           continue;
      if (edge.blocked)                                   continue;
      if (wheelchairOnly && !edge.wheelchairAccessible)   continue;

      visited.add(edge.to);
      queue.push({
        node:     edge.to,
        path:     [...path, edge.to],
        distance: distance + edge.distance * edge.congestion,
      });
    }
  }

  return { error: `No "${category}" facility reachable from "${source}".` };
}
