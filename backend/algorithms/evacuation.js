import { dijkstra } from './dijkstra.js';

/**
 * Emergency Evacuation Router
 *
 * Strategy:
 *   1. Identify all nodes adjacent to the danger building.
 *   2. Temporarily mark ALL edges connecting to/from the danger building as blocked.
 *   3. Run Dijkstra from source to each emergency exit, collecting all valid routes.
 *   4. Return the shortest safe route among all exits.
 *
 * This ensures evacuees never pass through the danger zone.
 *
 * @param {import('./graph.js').Graph}  graph
 * @param {string}  source         – building the user is currently in
 * @param {string}  dangerBuilding – building on fire / in lockdown
 * @param {Map<string,object>} buildingMap – name → building document
 * @param {boolean} wheelchairOnly
 * @returns {{ path:string[], distance:number, exit:string } | { error:string }}
 */
export function evacuate(graph, source, dangerBuilding, buildingMap, wheelchairOnly = false) {
  // ── Validation ────────────────────────────────────────────────────────────
  if (!graph.hasNode(source))        return { error: `Source "${source}" not found.` };
  if (!graph.hasNode(dangerBuilding)) return { error: `Danger building "${dangerBuilding}" not found.` };

  // ── Step 1: Collect emergency exits from the building map ─────────────────
  const exits = [...buildingMap.values()].filter((b) => b.isEmergencyExit).map((b) => b.name);

  if (exits.length === 0) {
    return { error: 'No emergency exits are defined on campus.' };
  }

  // ── Step 2: Build a patched graph that blocks all danger-zone edges ────────
  // We work directly on the adjacency list — temporarily mark edges as blocked.
  // Important: we CLONE the edge list so we can restore it.
  const patchedEdges = new Map();

  for (const [node, edges] of graph.adjacencyList.entries()) {
    patchedEdges.set(
      node,
      edges.map((e) => ({
        ...e,
        // Block any edge that touches the danger building
        blocked: e.blocked || node === dangerBuilding || e.to === dangerBuilding,
      }))
    );
  }

  // Temporarily override the adjacency list on the graph object
  const originalList = graph.adjacencyList;
  graph.adjacencyList = patchedEdges;

  // ── Step 3: Run Dijkstra to each exit, find shortest safe route ───────────
  let best = null;

  for (const exit of exits) {
    if (exit === source) {
      // Already at an exit — trivially safe
      best = { path: [source], distance: 0, exit: source };
      break;
    }

    const result = dijkstra(graph, source, exit, wheelchairOnly);

    if (!result.error) {
      if (best === null || result.distance < best.distance) {
        best = { ...result, exit };
      }
    }
  }

  // ── Step 4: Restore original graph ────────────────────────────────────────
  graph.adjacencyList = originalList;

  if (!best) {
    return {
      error: `No safe evacuation route from "${source}" while "${dangerBuilding}" is blocked. All exits may be unreachable.`,
    };
  }

  return best;
}
