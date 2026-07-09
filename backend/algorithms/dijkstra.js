/**
 * Dijkstra's Algorithm — Shortest Path on Weighted Graph
 *
 * Uses a simple min-priority queue (sorted array).
 * Ignores roads that are:
 *   • blocked === true
 *   • wheelchairOnly === true and the road is NOT wheelchair-accessible
 *
 * Time complexity: O((V + E) log V) with binary heap.
 *
 * @param {import('./graph.js').Graph} graph
 * @param {string}  source          – start building name
 * @param {string}  target          – destination building name
 * @param {boolean} wheelchairOnly  – if true, only traverse accessible roads
 * @returns {{ path: string[], distance: number } | { error: string }}
 */
export function dijkstra(graph, source, target, wheelchairOnly = false) {
  // ── Validation ────────────────────────────────────────────────────────────
  if (!graph.hasNode(source)) return { error: `Source building "${source}" not found in graph.` };
  if (!graph.hasNode(target)) return { error: `Target building "${target}" not found in graph.` };
  if (source === target)      return { path: [source], distance: 0 };

  // ── Initialise distances and predecessor map ──────────────────────────────
  const dist  = {};   // shortest known distance from source to each node
  const prev  = {};   // predecessor node on shortest path
  const visited = new Set();

  for (const node of graph.getAllNodes()) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[source] = 0;

  // Priority queue entries: [distance, nodeName]
  // We keep it sorted ascending by distance (simple approach for campus scale).
  const pq = [[0, source]];

  // ── Main relaxation loop ──────────────────────────────────────────────────
  while (pq.length > 0) {
    // Pop the node with the smallest tentative distance
    pq.sort((a, b) => a[0] - b[0]);
    const [currentDist, current] = pq.shift();

    if (visited.has(current)) continue;
    visited.add(current);

    // Early exit once we reach the target
    if (current === target) break;

    const neighbors = graph.getNeighbors(current);

    for (const edge of neighbors) {
      // Skip closed or inaccessible roads
      if (edge.blocked) continue;
      if (wheelchairOnly && !edge.wheelchairAccessible) continue;

      // Apply congestion penalty: congestion level multiplies effective distance
      const effectiveDist = edge.distance * edge.congestion;
      const newDist = currentDist + effectiveDist;

      if (newDist < dist[edge.to]) {
        dist[edge.to] = newDist;
        prev[edge.to] = current;
        pq.push([newDist, edge.to]);
      }
    }
  }

  // ── No path found ─────────────────────────────────────────────────────────
  if (dist[target] === Infinity) {
    return { error: `No route found from "${source}" to "${target}". All paths may be blocked.` };
  }

  // ── Reconstruct path by backtracking through prev[] ──────────────────────
  const path = [];
  let node = target;
  while (node !== null) {
    path.unshift(node);
    node = prev[node];
  }

  return {
    path,
    distance: Math.round(dist[target]), // round to nearest metre
  };
}
