/*
 * ============================================================================
 *  Campus Navigator & Route Planner — Standalone C++ Algorithm Demo
 *
 *  This file contains the COMPLETE, 100% CUSTOM implementation of:
 *    1. Graph Structure (Adjacency List using standard std::unordered_map)
 *    2. Dijkstra's Algorithm (Shortest Path using custom relaxation logic)
 *    3. Breadth-First Search (BFS) (Nearest Facility Search)
 *    4. Emergency Evacuation Router (Graph-patching to avoid danger zones)
 *
 *  All algorithms are coded line-by-line in this single file. No external
 *  libraries or pre-built routing functions are used. This makes it easy
 *  to run, inspect, and explain to your teacher!
 *
 *  COMPILE AND RUN:
 *    g++ -std=c++17 -O2 -o campus_navigator main.cpp
 *    .\campus_navigator.exe
 * ============================================================================
 */

#include <iostream>
#include <iomanip>
#include <string>
#include <vector>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <algorithm>
#include <climits>

// ============================================================================
//  SECTION 1: CUSTOM GRAPH IMPLEMENTATION (Adjacency List)
// ============================================================================

// Structure representing a road link (directed edge)
struct Edge {
    std::string to;                   // Destination building name
    int         distance;             // Real-world distance in meters
    bool        blocked;              // Is this specific road closed/blocked?
    bool        wheelchairAccessible; // Is the road step-free?
    int         congestion;           // Congestion factor: 1 (clear) to 5 (heavy)

    // Helper to calculate the effective weight of the road.
    // Dijkstra uses this effective weight (meters * congestion multiplier)
    int effectiveWeight() const {
        return distance * congestion;
    }
};

// Custom Graph class using an Adjacency List
class Graph {
public:
    // adjacency list: building_name -> list of outgoing edges
    std::unordered_map<std::string, std::vector<Edge>> adj;

    // Add a building node to the graph
    void addNode(const std::string& name) {
        if (adj.find(name) == adj.end()) {
            adj[name] = std::vector<Edge>();
        }
    }

    // Add a bidirectional road connection between two buildings
    void addEdge(const std::string& from,
                 const std::string& to,
                 int distance,
                 bool blocked = false,
                 bool wheelchair = true,
                 int  congestion = 1)
    {
        // Ensure both buildings are registered as nodes in our graph
        addNode(from);
        addNode(to);

        // Add connection from -> to
        adj[from].push_back({ to,   distance, blocked, wheelchair, congestion });
        // Add symmetric connection to -> from (undirected graph)
        adj[to  ].push_back({ from, distance, blocked, wheelchair, congestion });
    }

    // Check if building exists in the graph
    bool hasNode(const std::string& name) const {
        return adj.count(name) > 0;
    }

    // Helper to retrieve all building names in the graph
    std::vector<std::string> allNodes() const {
        std::vector<std::string> nodes;
        for (const auto& pair : adj) {
            nodes.push_back(pair.first);
        }
        return nodes;
    }
};

// ============================================================================
//  SECTION 2: DIJKSTRA'S SHORTEST PATH ALGORITHM (MANUAL IMPLEMENTATION)
// ============================================================================

struct DijkstraResult {
    bool                     found;     // Was a path successfully found?
    std::vector<std::string> path;      // Ordered sequence of buildings
    int                      distance;  // Cumulative shortest distance in meters
    std::string              error;     // Error message if path is not found
};

/**
 * Custom Dijkstra's Shortest Path Algorithm
 *
 * How it works:
 *  1. Initialise the distance of all buildings to infinity (INT_MAX), except start (0).
 *  2. Use a min-priority queue to always evaluate the closest unvisited building.
 *  3. For the current building, check all connected roads (edges).
 *  4. Skip roads that are blocked or fail wheelchair criteria.
 *  5. Relax the edges: if passing through the current building to a neighbour gives
 *     a shorter total distance than previously recorded, update the distance and predecessor.
 *  6. Repeat until the queue is empty or the target is reached.
 *  7. Backtrack from target to source using the predecessor map to build the path.
 */
DijkstraResult dijkstra(const Graph&       graph,
                        const std::string& source,
                        const std::string& target,
                        bool               wheelchairOnly = false)
{
    // Validate that the start and end nodes exist
    if (!graph.hasNode(source)) return { false, {}, 0, "Source node not found." };
    if (!graph.hasNode(target)) return { false, {}, 0, "Target node not found." };
    if (source == target)       return { true, { source }, 0, "" };

    // dist map tracks the shortest known distance from source to every node
    std::unordered_map<std::string, int> dist;
    // prev map tracks the parent node of each building to reconstruct the final path
    std::unordered_map<std::string, std::string> prev;
    // Set to keep track of visited nodes
    std::unordered_set<std::string> visited;

    // 1. Initialise distances to infinity
    for (const std::string& node : graph.allNodes()) {
        dist[node] = INT_MAX;
        prev[node] = "";
    }
    dist[source] = 0;

    // 2. Set up Min-Priority Queue of pairs: (distance, building_name)
    // std::greater comparison makes it a min-heap
    using PQEntry = std::pair<int, std::string>;
    std::priority_queue<PQEntry, std::vector<PQEntry>, std::greater<PQEntry>> pq;

    // Push the starting building with distance 0
    pq.push({ 0, source });

    while (!pq.empty()) {
        // Pop node with the smallest tentative distance
        auto [currentDist, current] = pq.top();
        pq.pop();

        // If node already visited, skip it
        if (visited.count(current)) continue;
        visited.insert(current);

        // If we reached the target building, we can stop early
        if (current == target) break;

        // 3. Look at all roads/connections leaving the current building
        auto it = graph.adj.find(current);
        if (it == graph.adj.end()) continue;

        for (const Edge& edge : it->second) {
            // Ignore roads that are closed/blocked
            if (edge.blocked) continue;
            // Ignore roads that are not wheelchair accessible in wheelchair mode
            if (wheelchairOnly && !edge.wheelchairAccessible) continue;

            // 4. Calculate tentative distance to neighbour
            int tentativeDist = dist[current] + edge.effectiveWeight();

            // 5. Relaxation: If new path is shorter, update it!
            if (tentativeDist < dist[edge.to]) {
                dist[edge.to] = tentativeDist;
                prev[edge.to] = current;
                pq.push({ tentativeDist, edge.to });
            }
        }
    }

    // If target distance remains infinity, there is no path
    if (dist[target] == INT_MAX) {
        return { false, {}, 0, "No safe path could be found (roads may be blocked)." };
    }

    // 6. Reconstruct the shortest path by backtracking
    std::vector<std::string> path;
    std::string current = target;
    while (!current.empty()) {
        path.push_back(current);
        current = prev[current];
    }
    // Reverse path to order it from source -> target
    std::reverse(path.begin(), path.end());

    return { true, path, dist[target], "" };
}

// ============================================================================
//  SECTION 3: BREADTH-FIRST SEARCH (BFS) (MANUAL IMPLEMENTATION)
// ============================================================================

struct BuildingInfo {
    std::string name;
    std::string category;
    bool        isEmergencyExit;
};

struct BFSResult {
    bool                     found;
    std::string              nearestBuilding;
    std::vector<std::string> path;
    int                      distance;
    std::string              error;
};

// Queue helper struct to hold nodes during traversal
struct BFSQueueEntry {
    std::string              node;
    std::vector<std::string> path;
    int                      distance;
};

/**
 * Custom Breadth-First Search (BFS) Algorithm
 *
 * BFS naturally finds the shortest path in terms of hop counts (turns/roads).
 * It is perfect for finding the closest facility of a specific type (e.g. ATM).
 *
 * How it works:
 *  1. Put the starting building in a queue and mark it as visited.
 *  2. Dequeue a node and check if its category matches our search target.
 *  3. If yes, return the result immediately.
 *  4. If no, fetch all unvisited road connections, add them to the queue and visited set.
 *  5. Repeat until queue is empty.
 */
BFSResult bfsNearest(const Graph& graph,
                     const std::string& source,
                     const std::string& targetCategory,
                     const std::unordered_map<std::string, BuildingInfo>& buildingMap,
                     bool wheelchairOnly = false)
{
    if (!graph.hasNode(source)) return { false, "", {}, 0, "Source node not found." };

    std::queue<BFSQueueEntry> q;
    std::unordered_set<std::string> visited;

    // Initialise search queue
    q.push({ source, { source }, 0 });
    visited.insert(source);

    while (!q.empty()) {
        BFSQueueEntry current = q.front();
        q.pop();

        // If we found a matching building category (excluding the source itself)
        if (current.node != source) {
            auto it = buildingMap.find(current.node);
            if (it != buildingMap.end() && it->second.category == targetCategory) {
                return { true, current.node, current.path, current.distance, "" };
            }
        }

        // Expand neighbours
        auto it = graph.adj.find(current.node);
        if (it != graph.adj.end()) {
            for (const Edge& edge : it->second) {
                if (edge.blocked) continue;
                if (wheelchairOnly && !edge.wheelchairAccessible) continue;

                if (visited.find(edge.to) == visited.end()) {
                    visited.insert(edge.to);

                    std::vector<std::string> newPath = current.path;
                    newPath.push_back(edge.to);

                    q.push({
                        edge.to,
                        newPath,
                        current.distance + edge.effectiveWeight()
                    });
                }
            }
        }
    }

    return { false, "", {}, 0, "No facility of category '" + targetCategory + "' found reachable." };
}

// ============================================================================
//  SECTION 4: EVACUATION ROUTER (MANUAL IMPLEMENTATION)
// ============================================================================

struct EvacuationResult {
    bool                     found;
    std::string              safeExit;
    std::vector<std::string> path;
    int                      distance;
    std::string              error;
};

/**
 * Evacuation Pathfinding
 *
 * Find the safest route from a building to any emergency exit by avoiding
 * the dangerous block entirely.
 *
 * How it works:
 *  1. Create a temporary "patched" graph.
 *  2. Mark all road edges touching the danger building as blocked = true.
 *  3. Find all nodes marked as emergency exits.
 *  4. Run Dijkstra to each emergency exit using the patched graph.
 *  5. Return the route with the shortest distance.
 */
EvacuationResult evacuate(const Graph& graph,
                          const std::string& source,
                          const std::string& dangerBuilding,
                          const std::unordered_map<std::string, BuildingInfo>& buildingMap,
                          bool wheelchairOnly = false)
{
    if (!graph.hasNode(source)) return { false, "", {}, 0, "Source node not found." };
    if (!graph.hasNode(dangerBuilding)) return { false, "", {}, 0, "Danger zone node not found." };

    // 1. Identify all emergency exit nodes on campus
    std::vector<std::string> exits;
    for (const auto& [name, info] : buildingMap) {
        if (info.isEmergencyExit) {
            exits.push_back(name);
        }
    }

    if (exits.empty()) {
        return { false, "", {}, 0, "No emergency exits configured on this campus." };
    }

    // 2. Clone the graph and block roads connected to the danger building
    Graph patchedGraph = graph;
    for (auto& [node, edges] : patchedGraph.adj) {
        for (Edge& edge : edges) {
            if (node == dangerBuilding || edge.to == dangerBuilding) {
                edge.blocked = true;
            }
        }
    }

    EvacuationResult bestRoute = { false, "", {}, INT_MAX, "" };

    // 3. Find shortest safe route to any exit
    for (const std::string& exitNode : exits) {
        if (source == exitNode) {
            return { true, exitNode, { source }, 0, "" };
        }

        DijkstraResult res = dijkstra(patchedGraph, source, exitNode, wheelchairOnly);
        if (res.found && res.distance < bestRoute.distance) {
            bestRoute.found = true;
            bestRoute.safeExit = exitNode;
            bestRoute.path = res.path;
            bestRoute.distance = res.distance;
        }
    }

    if (!bestRoute.found) {
        bestRoute.error = "All evacuation paths are blocked by the danger building: " + dangerBuilding;
    }

    return bestRoute;
}

// ============================================================================
//  SECTION 5: DEMO RUNNER & SCENARIOS
// ============================================================================

// Static Campus Buildings list
std::vector<BuildingInfo> getCampusBuildings() {
    return {
        { "Library",        "library",  false },
        { "CSE Block",      "academic", false },
        { "ECE Block",      "academic", false },
        { "MBA Block",      "academic", false },
        { "Hostel A",       "hostel",   false },
        { "Hostel B",       "hostel",   false },
        { "Main Canteen",   "canteen",  false },
        { "ATM",            "atm",      false },
        { "Parking",        "parking",  false },
        { "Medical Center", "medical",  false },
        { "Main Gate",      "gate",     false },
        { "Emergency Exit", "exit",     true  }
    };
}

// Static Campus Roads list
struct StaticRoad { std::string from, to; int dist; bool wheelchair; };
std::vector<StaticRoad> getCampusRoads() {
    return {
        { "Library",        "CSE Block",      120, true  },
        { "Library",        "MBA Block",      150, true  },
        { "Library",        "Medical Center", 100, true  },
        { "Library",        "Main Canteen",   130, true  },
        { "Library",        "Main Gate",      200, true  },
        { "Library",        "ATM",            160, true  },
        { "CSE Block",      "ECE Block",      100, true  },
        { "CSE Block",      "Emergency Exit", 180, false },
        { "CSE Block",      "ATM",            150, true  },
        { "CSE Block",      "Medical Center", 140, true  },
        { "ECE Block",      "ATM",            120, true  },
        { "ECE Block",      "Parking",        130, true  },
        { "ECE Block",      "Emergency Exit", 220, false },
        { "MBA Block",      "Hostel A",       120, true  },
        { "MBA Block",      "Medical Center", 100, true  },
        { "Hostel A",       "Hostel B",        80, true  },
        { "Hostel A",       "ATM",             90, true  },
        { "Hostel A",       "Main Canteen",   110, true  },
        { "Hostel B",       "Main Gate",      100, true  },
        { "Hostel B",       "Main Canteen",   120, true  },
        { "Main Canteen",   "ATM",             80, true  },
        { "Main Canteen",   "Main Gate",      120, true  },
        { "ATM",            "Parking",         60, true  },
        { "Parking",        "Emergency Exit", 200, false },
        { "Medical Center", "Emergency Exit", 150, true  }
    };
}

// Construct the campus graph
Graph buildCampusGraph() {
    Graph g;
    for (const auto& b : getCampusBuildings()) {
        g.addNode(b.name);
    }
    for (const auto& r : getCampusRoads()) {
        g.addEdge(r.from, r.to, r.dist, false, r.wheelchair, 1);
    }
    return g;
}

// Helper to format the turn-by-turn console logs
void printSeparator(char c = '-', int len = 60) {
    std::cout << std::string(len, c) << "\n";
}

void printHeader(const std::string& title) {
    std::cout << "\n";
    printSeparator('=');
    std::cout << "  " << title << "\n";
    printSeparator('=');
}

void printPath(const std::vector<std::string>& path, int distance) {
    std::cout << "  Route: ";
    for (size_t i = 0; i < path.size(); ++i) {
        std::cout << path[i];
        if (i + 1 < path.size()) std::cout << " -> ";
    }
    std::cout << "\n";
    std::cout << "  Distance    : " << distance << " meters\n";
    int minutes = (distance + 79) / 80;
    std::cout << "  Walking time: ~" << minutes << " minute(s)\n";
    std::cout << "\n  Turn-by-turn Directions:\n";
    for (size_t i = 0; i < path.size(); ++i) {
        if (i == 0)
            std::cout << "    [START] " << path[i] << "\n";
        else if (i == path.size() - 1)
            std::cout << "    [ ARRIVE ] " << path[i] << "\n";
        else
            std::cout << "    [" << std::setw(3) << i << "  ] Go to " << path[i] << "\n";
    }
}

int main() {
    std::cout << "\n";
    printSeparator('*');
    std::cout << "  CAMPUS NAVIGATOR - Algorithm Demo (C++)\n";
    std::cout << "  Custom implementation of Dijkstra and BFS\n";
    printSeparator('*');

    Graph graph = buildCampusGraph();

    std::unordered_map<std::string, BuildingInfo> buildingMap;
    for (const auto& b : getCampusBuildings()) {
        buildingMap[b.name] = b;
    }

    std::cout << "\n  Campus loaded successfully: " << graph.allNodes().size() << " buildings, "
              << getCampusRoads().size() << " roads.\n";

    // Scenario 1: Library to Hostel A
    printHeader("DEMO 1: Dijkstra Shortest Path (Library -> Hostel A)");
    {
        DijkstraResult res = dijkstra(graph, "Library", "Hostel A");
        if (res.found) {
            printPath(res.path, res.distance);
        } else {
            std::cout << "  ERROR: " << res.error << "\n";
        }
    }

    // Scenario 2: Dijkstra with Blocked Road (Hostel A -> ATM is Blocked)
    printHeader("DEMO 2: Dijkstra Shortest Path with Blocked Road");
    std::cout << "  Scenario: Road between Library and ATM is BLOCKED.\n";
    {
        Graph blockedGraph = graph;
        // Block Library <-> ATM
        for (Edge& e : blockedGraph.adj["Library"]) {
            if (e.to == "ATM") e.blocked = true;
        }
        for (Edge& e : blockedGraph.adj["ATM"]) {
            if (e.to == "Library") e.blocked = true;
        }

        DijkstraResult res = dijkstra(blockedGraph, "Library", "ATM");
        if (res.found) {
            printPath(res.path, res.distance);
        } else {
            std::cout << "  ERROR: " << res.error << "\n";
        }
    }

    // Scenario 3: BFS Facility Search
    printHeader("DEMO 3: BFS Nearest Canteen Search from CSE Block");
    {
        BFSResult res = bfsNearest(graph, "CSE Block", "canteen", buildingMap);
        if (res.found) {
            std::cout << "  Nearest Canteen building found: " << res.nearestBuilding << "\n";
            printPath(res.path, res.distance);
        } else {
            std::cout << "  ERROR: " << res.error << "\n";
        }
    }

    // Scenario 4: Evacuation Path Finding
    printHeader("DEMO 4: Evacuation Route (MBA Block, Danger: Library)");
    std::cout << "  Scenario: Emergency fire at Library! Avoid it.\n";
    {
        EvacuationResult res = evacuate(graph, "MBA Block", "Library", buildingMap);
        if (res.found) {
            std::cout << "  Safe exit building reached: " << res.safeExit << "\n";
            printPath(res.path, res.distance);
        } else {
            std::cout << "  ERROR: " << res.error << "\n";
        }
    }

    // Scenario 5: Wheelchair accessible mode
    printHeader("DEMO 5: Wheelchair-Accessible path check");
    std::cout << "  Scenario: Route from CSE Block to Emergency Exit.\n";
    {
        std::cout << "  [Normal Route]:\n";
        DijkstraResult resNormal = dijkstra(graph, "CSE Block", "Emergency Exit", false);
        if (resNormal.found) printPath(resNormal.path, resNormal.distance);

        std::cout << "\n  [Wheelchair Accessible Route]:\n";
        DijkstraResult resWC = dijkstra(graph, "CSE Block", "Emergency Exit", true);
        if (resWC.found) {
            printPath(resWC.path, resWC.distance);
        } else {
            std::cout << "  ERROR: " << resWC.error << "\n";
        }
    }

    printSeparator('*');
    std::cout << "  All demo runs completed.\n";
    printSeparator('*');
    std::cout << "\n";

    return 0;
}
