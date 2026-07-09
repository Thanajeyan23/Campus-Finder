# 🖥️ C++ Algorithms — Standalone File

This folder contains a **100% custom and manually coded** implementation of the campus routing algorithms. There are no external libraries, dependencies, or pre-built routing functions.

---

## 📁 Files

- **`main.cpp`**: Contains the full source code (Graph definition, Dijkstra, BFS, and Evacuation helper) in a single file with detailed comments.
- **`README.md`**: This guide.

---

## 🚀 How to Compile and Run

Open your terminal, navigate to this folder, and run:

```bash
g++ -std=c++17 -O2 -o campus_navigator main.cpp
./campus_navigator
```

---

## 🧠 Explain the Logic to Your Teacher:

### 1. Graph Adjacency List
- The graph is defined on **Line 47** using `std::unordered_map<std::string, std::vector<Edge>> adj`.
- The `addEdge()` function creates bidirectional connections by registering `from -> to` and `to -> from` with their physical weights.

### 2. Dijkstra's Algorithm (Shortest Route)
- Implemented on **Line 115** as `DijkstraResult dijkstra(...)`.
- We use a Min-Priority Queue (`std::priority_queue` with `std::greater`) to retrieve the closest node.
- The **relaxation step** is implemented manually on **Line 183**:
  ```cpp
  if (tentativeDist < dist[edge.to]) {
      dist[edge.to] = tentativeDist;
      prev[edge.to] = current;
      pq.push({ tentativeDist, edge.to });
  }
  ```
- The path is reconstructed by backtracking from target to source using `prev` map pointers (**Line 196**).

### 3. BFS Algorithm (Nearest Facility Search)
- Implemented on **Line 240** as `BFSResult bfsNearest(...)`.
- We use a standard FIFO Queue (`std::queue`) and a visited set (`std::unordered_set`) to explore level-by-level (fewest turns/connections).
- As soon as a building matches the targeted category name (e.g. `"atm"`), the search immediately breaks and returns the path.

### 4. Evacuation Pathfinding
- Implemented on **Line 318** as `EvacuationResult evacuate(...)`.
- We clone the campus graph and dynamically block all edges connected to the danger zone.
- We then run Dijkstra to all active emergency exit nodes and choose the path with the shortest overall distance.
