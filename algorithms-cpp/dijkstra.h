/*
 * ============================================================
 *  dijkstra.h / dijkstra.cpp
 *  Campus Navigator — Dijkstra's Shortest Path Algorithm
 *
 *  THEORY:
 *  Dijkstra's algorithm finds the shortest path from a single
 *  source node to all other nodes in a weighted graph with
 *  NON-NEGATIVE edge weights.
 *
 *  It works like a greedy "smart BFS":
 *    • Always expand the node with the SMALLEST known distance.
 *    • When a shorter path to a neighbor is found, update it.
 *    • Repeat until the destination is reached.
 *
 *  TIME COMPLEXITY:  O((V + E) log V)  with a min-heap priority queue
 *  SPACE COMPLEXITY: O(V)              for dist[], prev[], visited set
 *
 *  V = number of buildings, E = number of roads
 * ============================================================
 */

#pragma once
#include "campus_graph.h"
#include <string>
#include <vector>
#include <unordered_map>
#include <queue>
#include <climits>

// Result structure returned by dijkstra()
struct DijkstraResult {
    bool              found;      // false if no path exists
    std::vector<std::string> path;    // ordered list of buildings
    int               distance;  // total effective distance in metres
    std::string       error;     // set when found == false
};

/*
 * dijkstra()
 *
 * @param graph         The campus graph (adjacency list)
 * @param source        Starting building name
 * @param target        Destination building name
 * @param wheelchairOnly If true, only use wheelchair-accessible roads
 * @return DijkstraResult with path and distance, or error message
 */
DijkstraResult dijkstra(const Graph&       graph,
                         const std::string& source,
                         const std::string& target,
                         bool               wheelchairOnly = false)
{
    // ── Step 1: Validate inputs ─────────────────────────────────────────────
    if (!graph.hasNode(source))
        return { false, {}, 0, "Source building not found: " + source };
    if (!graph.hasNode(target))
        return { false, {}, 0, "Target building not found: " + target };
    if (source == target)
        return { true, { source }, 0, "" };  // trivial case

    // ── Step 2: Initialise distance and predecessor maps ───────────────────
    std::unordered_map<std::string, int>         dist;   // dist[node] = best distance from source
    std::unordered_map<std::string, std::string> prev;   // prev[node] = its predecessor on best path

    for (auto& node : graph.allNodes()) {
        dist[node] = INT_MAX;   // infinity = not yet reached
        prev[node] = "";
    }
    dist[source] = 0;

    // ── Step 3: Priority queue — min-heap of (distance, nodeName) ──────────
    // std::priority_queue is a MAX-heap by default, so we negate distances
    // to simulate a MIN-heap.
    using PQEntry = std::pair<int, std::string>;
    std::priority_queue<PQEntry, std::vector<PQEntry>, std::greater<PQEntry>> pq;
    pq.push({ 0, source });

    // ── Step 4: Main relaxation loop ────────────────────────────────────────
    while (!pq.empty()) {
        auto [currentDist, current] = pq.top();
        pq.pop();

        // If we already found a better path to this node, skip
        if (currentDist > dist[current]) continue;

        // Early exit: we've reached the target
        if (current == target) break;

        // Examine each road leaving 'current'
        for (const Edge& edge : graph.neighbors(current)) {
            if (edge.blocked)                            continue;  // road closed
            if (wheelchairOnly && !edge.wheelchairAccessible) continue;

            // Congestion acts as a multiplier on distance
            int newDist = dist[current] + edge.effectiveWeight();

            // Relaxation: update if we found a shorter path
            if (newDist < dist[edge.to]) {
                dist[edge.to] = newDist;
                prev[edge.to] = current;
                pq.push({ newDist, edge.to });
            }
        }
    }

    // ── Step 5: Check if target was reached ─────────────────────────────────
    if (dist[target] == INT_MAX) {
        return { false, {}, 0, "No route found from " + source + " to " + target + ". All paths may be blocked." };
    }

    // ── Step 6: Reconstruct path by backtracking through prev[] ─────────────
    std::vector<std::string> path;
    std::string node = target;
    while (!node.empty()) {
        path.push_back(node);
        node = prev[node];
    }
    // Path was built backwards (target → source), so reverse it
    std::reverse(path.begin(), path.end());

    return { true, path, dist[target], "" };
}
