/*
 * ============================================================
 *  bfs.h
 *  Campus Navigator — BFS Nearest Facility Finder
 *
 *  THEORY:
 *  Breadth-First Search (BFS) explores the graph level by level —
 *  first all nodes 1 hop away, then 2 hops, then 3, and so on.
 *
 *  Because BFS expands in order of HOP COUNT, the FIRST node it
 *  finds of the requested category is the NEAREST (fewest hops).
 *  We also accumulate real distances to return exact metres.
 *
 *  TIME COMPLEXITY:  O(V + E)  — every node and edge visited once
 *  SPACE COMPLEXITY: O(V)      — visited set + queue
 *
 *  Difference from Dijkstra:
 *    • BFS treats all edges as equal weight (hop count).
 *    • Dijkstra minimises actual weighted distance.
 *    • For "nearest by category" we use BFS because it's simpler
 *      and gives the fewest-turns route (intuitive for campus nav).
 * ============================================================
 */

#pragma once
#include "campus_graph.h"
#include <string>
#include <vector>
#include <queue>
#include <unordered_set>
#include <unordered_map>

// ── BFS queue entry ──────────────────────────────────────────────────────────
struct BFSEntry {
    std::string              node;      // current building
    std::vector<std::string> path;      // path taken so far (from source)
    int                      distance;  // accumulated distance in metres
};

// ── BFS result ───────────────────────────────────────────────────────────────
struct BFSResult {
    bool                     found;
    std::string              nearestBuilding;
    std::string              category;
    std::vector<std::string> path;
    int                      distance;
    std::string              error;
};

/*
 * bfsNearest()
 *
 * Find the nearest building of a requested category using BFS.
 *
 * @param graph           Campus graph
 * @param source          Starting building
 * @param category        Category to find (e.g. "atm", "canteen")
 * @param buildingMap     name → BuildingInfo lookup
 * @param wheelchairOnly  Only traverse accessible roads
 */
BFSResult bfsNearest(
    const Graph& graph,
    const std::string& source,
    const std::string& category,
    const std::unordered_map<std::string, BuildingInfo>& buildingMap,
    bool wheelchairOnly = false)
{
    if (!graph.hasNode(source))
        return { false, "", category, {}, 0, "Source not found: " + source };

    // ── Initialise BFS ───────────────────────────────────────────────────────
    std::queue<BFSEntry>      q;
    std::unordered_set<std::string> visited;

    q.push({ source, { source }, 0 });
    visited.insert(source);

    // ── BFS loop ─────────────────────────────────────────────────────────────
    while (!q.empty()) {
        BFSEntry current = q.front();
        q.pop();

        // Check if current node matches the requested category
        // (we skip the source itself — you're already there)
        if (current.node != source) {
            auto it = buildingMap.find(current.node);
            if (it != buildingMap.end() && it->second.category == category) {
                // Found the nearest building of the requested type!
                return { true, current.node, category, current.path, current.distance, "" };
            }
        }

        // Expand neighbours (BFS: push all unvisited neighbours)
        for (const Edge& edge : graph.neighbors(current.node)) {
            if (visited.count(edge.to))                      continue;
            if (edge.blocked)                                continue;
            if (wheelchairOnly && !edge.wheelchairAccessible) continue;

            visited.insert(edge.to);

            // Build new path by appending the neighbor
            std::vector<std::string> newPath = current.path;
            newPath.push_back(edge.to);

            q.push({
                edge.to,
                newPath,
                current.distance + edge.distance * edge.congestion
            });
        }
    }

    return { false, "", category, {}, 0,
             "No \"" + category + "\" facility reachable from \"" + source + "\"." };
}
