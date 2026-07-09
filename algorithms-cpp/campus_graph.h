/*
 * ============================================================
 *  campus_graph.h
 *  Campus Navigator — Graph Data Structure
 *
 *  Implements an undirected weighted adjacency-list graph.
 *  Each node = campus building name (string).
 *  Each edge = Road connecting two buildings, with:
 *      • distance  (metres)
 *      • blocked   (road closed)
 *      • wheelchair_accessible
 *      • congestion (1–5 multiplier on distance)
 * ============================================================
 */

#pragma once
#include <string>
#include <vector>
#include <unordered_map>
#include <algorithm>

// ── Edge (Road) ─────────────────────────────────────────────────────────────
struct Edge {
    std::string to;               // Destination building name
    int         distance;         // Distance in metres
    bool        blocked;          // Road closed?
    bool        wheelchairAccessible;
    int         congestion;       // 1 (clear) … 5 (severe)

    // Effective weight used by Dijkstra: distance × congestion factor
    int effectiveWeight() const { return distance * congestion; }
};

// ── Graph ────────────────────────────────────────────────────────────────────
class Graph {
public:
    // Adjacency list: building_name → list of roads leaving it
    std::unordered_map<std::string, std::vector<Edge>> adj;

    // Add a building (node) to the graph
    void addNode(const std::string& name) {
        if (adj.find(name) == adj.end()) {
            adj[name] = {};
        }
    }

    /*
     * addEdge — undirected edge
     * Adding A→B also adds B→A so the graph is always symmetric.
     */
    void addEdge(const std::string& from,
                 const std::string& to,
                 int distance,
                 bool blocked = false,
                 bool wheelchair = true,
                 int  congestion = 1)
    {
        addNode(from);
        addNode(to);

        // A → B
        adj[from].push_back({ to,   distance, blocked, wheelchair, congestion });
        // B → A (same weight, symmetric)
        adj[to  ].push_back({ from, distance, blocked, wheelchair, congestion });
    }

    // Check whether a node exists
    bool hasNode(const std::string& name) const {
        return adj.count(name) > 0;
    }

    // Collect all node names
    std::vector<std::string> allNodes() const {
        std::vector<std::string> nodes;
        nodes.reserve(adj.size());
        for (auto& kv : adj) nodes.push_back(kv.first);
        return nodes;
    }

    // Return edges from a given node (empty vector if node missing)
    const std::vector<Edge>& neighbors(const std::string& node) const {
        static const std::vector<Edge> EMPTY;
        auto it = adj.find(node);
        return (it != adj.end()) ? it->second : EMPTY;
    }
};

// ── Campus data ──────────────────────────────────────────────────────────────
// Mirrors the seed data used by the backend database.
// Used to construct the demo graph in main.cpp.

struct BuildingInfo {
    std::string name;
    std::string category;
    bool        isEmergencyExit;
};

// All 12 campus buildings
inline std::vector<BuildingInfo> getCampusBuildings() {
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
        { "Emergency Exit", "exit",     true  },
    };
}

// All 25 campus roads: { from, to, distance, wheelchairAccessible }
struct RoadInfo { std::string from, to; int dist; bool wheelchair; };

inline std::vector<RoadInfo> getCampusRoads() {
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
        { "Medical Center", "Emergency Exit", 150, true  },
    };
}

// Builds a Graph from the static campus data above
inline Graph buildCampusGraph() {
    Graph g;
    for (auto& b  : getCampusBuildings()) g.addNode(b.name);
    for (auto& r  : getCampusRoads())
        g.addEdge(r.from, r.to, r.dist, /*blocked=*/false, r.wheelchair, /*congestion=*/1);
    return g;
}
