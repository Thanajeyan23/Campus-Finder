# 🧭 Campus Navigator & Route Planner

A full-stack web application designed for navigating a large university campus (LPU-style). It allows users to find shortest routes, avoid blocked roads, locate the nearest facilities, and generate emergency evacuation routes — all visualized on a live, interactive SVG campus map. 

Additionally, the project features a **standalone C++ implementation** of all core pathfinding algorithms, perfect for standalone runs, testing, or academic demonstrations.

---

## 🚀 Tech Stack

| Layer | Technology | Description |
|-------|------------|-------------|
| **Frontend** | React 18 + Vite + Tailwind CSS | Fast, interactive, and responsive UI |
| **Backend** | Node.js + Express | RESTful API server |
| **Database** | SQLite via `sql.js` (WebAssembly) | Pure JavaScript/Wasm SQLite, **zero installation or local database setup required** |
| **State Management** | Zustand | Light and fast state management |
| **Map Rendering** | SVG-based Canvas | Custom coordinate mapping with animated route drawing |
| **Algorithms (JS)** | Dijkstra, BFS, Evacuation | Core routing logic implemented in vanilla JavaScript |
| **Algorithms (C++)** | Dijkstra, BFS, Evacuation | Independent C++ standalone algorithm demonstration |

---

## 📁 Repository Structure

```
Campus-Navigator/
├── frontend/             # Frontend React Web Application
│   ├── src/
│   │   ├── components/   # Interactive CampusMap, SearchPanel, RoutePanel, etc.
│   │   ├── pages/        # Home and Admin Page
│   │   ├── store/        # Zustand global store (Zustand state management)
│   │   ├── services/     # Axios API service layer
│   │   ├── data/         # Static campus graph nodes/coordinates
│   │   └── App.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/              # Node.js Express REST API
│   ├── algorithms/       # JS Routing algorithms (Graph, Dijkstra, BFS, Evacuation)
│   ├── db/               # SQLite database loader and connection configuration
│   ├── controllers/      # Route handler controllers (buildings, roads, routing)
│   ├── routes/           # Express router endpoints
│   ├── seed/             # Seed script to build the initial campus database
│   ├── server.js         # Entry point for backend server
│   ├── .env.example      # Example environment variables
│   └── package.json
│
├── algorithms-cpp/       # Standalone C++ Algorithm Implementations
│   ├── main.cpp          # Full C++ interactive terminal demo containing all logic
│   ├── campus_graph.h    # Custom Graph structure (adjacency list)
│   ├── dijkstra.h        # Dijkstra's shortest path implementation
│   ├── bfs.h             # BFS nearest facility search implementation
│   ├── evacuation.h      # Graph patching and emergency evacuation router
│   └── README.md         # Dedicated C++ compilation guide
│
├── .gitignore            # Git exclusion file (prevents committing node_modules, binaries, db, etc.)
└── README.md             # Project documentation (this file)
```

---

## ⚡ Quick Start & Installation

### Prerequisites
- **Node.js** 18+ (which includes `npm`)
- **C++ Compiler** (optional, e.g., `g++` supporting C++17, if you wish to run the standalone C++ demo)

---

### 1. Backend Setup

The backend utilizes `sql.js` (SQLite compiled to WebAssembly). This means **you do not need to install MongoDB, SQLite, or any database server locally**. The database runs entirely in memory and is automatically persisted to a local file (`campus_navigator.db`).

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   * Copy the `.env.example` file to create a `.env` file:
     ```bash
     cp .env.example .env
     ```
   * *Note: The default variables are already pre-configured to work immediately.*
4. **Seed the database** (Creates the SQLite table schema and populates buildings and road data):
   ```bash
   npm run seed
   ```
5. Start the backend developer server:
   ```bash
   npm run dev
   ```
   * The backend server runs at: `http://localhost:5000`

---

### 2. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   * The frontend web app runs at: `http://localhost:5173`
   * Open the link in your browser to view and navigate the campus map!

---

### 3. C++ Standalone Demo Setup

If you want to compile and run the independent C++ console version:

1. Navigate to the C++ folder:
   ```bash
   cd algorithms-cpp
   ```
2. Compile the code:
   ```bash
   g++ -std=c++17 -O2 -o campus_navigator main.cpp
   ```
3. Run the compiled executable:
   * **Windows**:
     ```bash
     .\campus_navigator.exe
     ```
   * **macOS / Linux**:
     ```bash
     ./campus_navigator
     ```

---

## 🎨 Features & Capabilities

- 🗺️ **Interactive SVG Campus Map**: Live rendering of campus nodes (buildings) and links (roads) with smooth path-drawing transitions.
- 🔵 **Shortest Path Router**: Computes the shortest distance using Dijkstra's algorithm.
- 🔴 **Real-time Road Blocking**: Admin panel allows toggling roads as blocked, which excludes them dynamically from routing algorithms.
- 🚦 **Traffic Congestion Simulation**: Configure congestion levels (1 to 5) on specific roads. This acts as an edge weight multiplier in Dijkstra's algorithm.
- 📍 **Nearest Facility Locator**: Employs Breadth-First Search (BFS) to find the closest facility matching a specific category (e.g., ATM, Canteen, Library) from your current position.
- 🚨 **Emergency Evacuation Routes**: Dynamically isolates a danger zone (blocks all connecting edges to that building) and computes the safest path to the nearest Emergency Exit.
- ♿ **Wheelchair Accessibility Mode**: Filters routes to only utilize step-free, wheelchair-friendly paths.
- ⏱️ **Time Estimation**: Calculates walking time based on a standard pedestrian speed of 80 meters/minute.
- 🔧 **Admin Control Panel**: Interface to block/unblock roads and set congestion levels.
- 🌙 **Dark/Light Mode Toggle**: Built-in CSS variables for seamless theme shifting.

---

## 🧠 Core Algorithms Explanation

### 1. Dijkstra's Algorithm (Shortest Route)
- Uses a priority-queue based relaxation mechanism.
- Filters out any road marked as `blocked`.
- Applies the congestion multiplier (`distance * congestion`) to calculate the effective weight of each edge.
- Backtracks from the target to the source building to build the coordinate path.

### 2. Breadth-First Search (Nearest Facility)
- Explores the campus graph level-by-level (unweighted shortest path in terms of steps/intersections).
- Visited nodes are tracked to prevent loops.
- Terminates immediately upon encountering the first building belonging to the requested category.

### 3. Emergency Evacuation Router
- Modifies the graph structure temporarily by disabling/removing all edges connected to the "danger building".
- Runs Dijkstra's algorithm in parallel to find routes to all designated emergency exit nodes.
- Identifies and returns the route that yields the shortest distance to a safe exit.

---

## 🗺️ Backend API Reference

| Method | Endpoint | Description | Query Parameters / Body |
|--------|----------|-------------|-------------------------|
| **GET** | `/api/buildings` | Get all campus buildings | None |
| **GET** | `/api/route` | Shortest path route | `from`, `to`, `wheelchair` (boolean) |
| **GET** | `/api/nearest` | Find nearest facility category | `from`, `category`, `wheelchair` (boolean) |
| **GET** | `/api/evacuate` | Emergency evacuation route | `from`, `danger`, `wheelchair` (boolean) |
| **GET** | `/api/roads` | Get all roads and statuses | None |
| **POST** | `/api/roads/block` | Block a road | `{ "from": "Building A", "to": "Building B" }` |
| **POST** | `/api/roads/unblock` | Unblock a road | `{ "from": "Building A", "to": "Building B" }` |
| **POST** | `/api/roads/congestion` | Set road congestion level | `{ "from": "Building A", "to": "Building B", "level": 1-5 }` |
| **POST** | `/api/roads/add` | Add a new road connection | `{ "from": "A", "to": "B", "distance": 100 }` |

---

## 💻 GitHub Deployment Instructions

To push this project to your GitHub repository for the first time, run the following commands in the root `Campus-Navigator/` folder:

```bash
# 1. Initialize git repository
git init

# 2. Add all files (the .gitignore will automatically skip node_modules and builds)
git add .

# 3. Create initial commit
git commit -m "feat: initial commit - campus navigator project with SQLite db and C++ standalone demo"

# 4. Rename default branch to main
git branch -M main

# 5. Add your remote repository URL (replace with your repository link)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git

# 6. Push to GitHub
git push -u origin main
```

---

## 🎓 Project Context

Developed as part of the **Summer PEP Project** for the Computer Science & Engineering department at LPU. The project serves as an educational model combining graph theory, full-stack web engineering, and standalone native systems programming.
