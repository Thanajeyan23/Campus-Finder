/*
 * ============================================================
 *  evacuation.h
 *  Campus Navigator — Emergency Evacuation Router
 *
 *  THEORY:
 *  During an emergency, we need to route students AWAY from
 *  a dangerous building (e.g., fire in Library) to the nearest
 *  Emergency Exit — without passing through the danger zone.
 *
 *  STRATEGY (Graph Patching):
 *  1. Identify the danger building.
 *  2. Create a MODIFIED graph where ALL edges touching the
 *     danger building are temporarily marked as blocked.
 *  3. Find all Emergency Exit nodes on campus.
 *  4. Run Dijkstra from the source to EACH emergency exit.
 *  5. Return the shortest safe route among all exits.
 *
 *  WHY GRAPH PATCHING?
 *  Simply telling Dijkstra to avoid one node doesn't work cleanly
 *  with a standard implementation. Instead, we remove the node's
 *  edges from consideration — same effect, cleaner code.
 *
 *  TIME COMPLEXITY:  O(X × (V + E) log V)
 *                    X = number of emergency exits (usually 1–3)
 * ============================================================
 */

#pragma once
#include "campus_graph.h"
#include "dijkstra.h"
#include <string>
#include <vector>
#include <unordered_map>
#include <climits>

// ── Evacuation result ────────────────────────────────────────────────────────
struct EvacuationResult {
    bool                     found;
    std::string              safeExit;    // name of the exit reached
    std::vector<std::string> path;
    int                      distance;
    std::string              error;
};

/*
 * evacuate()
 *
 * @param graph          Original campus graph
 * @param source         Where the student currently is
 * @param dangerBuilding Building to avoid entirely
 * @param buildingMap    name → BuildingInfo (to find emergency exits)
 * @param wheelchairOnly Only wheelchair-accessible roads
 */
EvacuationResult evacuate(
    const Graph& graph,
    const std::string& source,
    const std::string& dangerBuilding,
    const std::unordered_map<std::string, BuildingInfo>& buildingMap,
    bool wheelchairOnly = false)
{
    // ── Validate ─────────────────────────────────────────────────────────────
    if (!graph.hasNode(source))
        return { false, "", {}, 0, "Source not found: " + source };
    if (!graph.hasNode(dangerBuilding))
        return { false, "", {}, 0, "Danger building not found: " + dangerBuilding };

    // ── Step 1: Collect all emergency exits ───────────────────────────────
    std::vector<std::string> exits;
    for (auto& [name, info] : buildingMap) {
        if (info.isEmergencyExit) exits.push_back(name);
    }
    if (exits.empty())
        return { false, "", {}, 0, "No emergency exits defined on campus." };

    // ── Step 2: Build a patched graph (block danger-zone edges) ──────────
    //  We copy the adjacency list and mark any edge that leads to/from
    //  the danger building as blocked.
    Graph patched;
    for (auto& [node, edges] : graph.adj) {
        patched.addNode(node);
        for (const Edge& e : edges) {
            Edge patchedEdge = e;
            // Block edge if EITHER endpoint is the danger building
            if (node == dangerBuilding || e.to == dangerBuilding) {
                patchedEdge.blocked = true;
            }
            patched.adj[node].push_back(patchedEdge);
        }
    }

    // ── Step 3: Run Dijkstra to each exit, keep the shortest ─────────────
    EvacuationResult best { false, "", {}, INT_MAX, "" };

    for (const std::string& exitNode : exits) {
        // Edge case: already at an exit
        if (source == exitNode) {
            return { true, exitNode, { exitNode }, 0, "" };
        }

        DijkstraResult res = dijkstra(patched, source, exitNode, wheelchairOnly);

        if (res.found && res.distance < best.distance) {
            best.found    = true;
            best.safeExit = exitNode;
            best.path     = res.path;
            best.distance = res.distance;
        }
    }

    if (!best.found) {
        best.error = "No safe evacuation route from \"" + source +
                     "\" while \"" + dangerBuilding + "\" is blocked. All exits unreachable.";
    }

    return best;
}
