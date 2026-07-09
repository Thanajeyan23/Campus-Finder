/**
 * Graph — Adjacency List Implementation
 *
 * Each node is a building name (string).
 * Each edge stores { to, distance, blocked, wheelchairAccessible, congestion }.
 *
 * The graph is UNDIRECTED: adding an edge A→B also creates B→A automatically.
 */
export class Graph {
  constructor() {
    /** @type {Map<string, Array<{to:string, distance:number, blocked:boolean, wheelchairAccessible:boolean, congestion:number}>>} */
    this.adjacencyList = new Map();
  }

  /** Register a node (building) in the graph */
  addNode(name) {
    if (!this.adjacencyList.has(name)) {
      this.adjacencyList.set(name, []);
    }
  }

  /**
   * Add an undirected weighted edge between two buildings.
   * @param {string} from
   * @param {string} to
   * @param {number} distance   – distance in metres
   * @param {boolean} blocked   – true = road is closed
   * @param {boolean} wheelchairAccessible
   * @param {number}  congestion – 1–5 traffic factor
   */
  addEdge(from, to, distance, blocked = false, wheelchairAccessible = true, congestion = 1) {
    // Ensure both endpoints exist as nodes
    this.addNode(from);
    this.addNode(to);

    const edgeA = { to, distance, blocked, wheelchairAccessible, congestion };
    const edgeB = { to: from, distance, blocked, wheelchairAccessible, congestion };

    // Avoid duplicate edges (idempotent rebuild)
    if (!this.adjacencyList.get(from).some((e) => e.to === to)) {
      this.adjacencyList.get(from).push(edgeA);
    }
    if (!this.adjacencyList.get(to).some((e) => e.to === from)) {
      this.adjacencyList.get(to).push(edgeB);
    }
  }

  /** Return all neighbours (edges) of a node */
  getNeighbors(node) {
    return this.adjacencyList.get(node) || [];
  }

  /** Return every node name in the graph */
  getAllNodes() {
    return [...this.adjacencyList.keys()];
  }

  /** Check whether a node exists */
  hasNode(name) {
    return this.adjacencyList.has(name);
  }
}

/**
 * Build a Graph instance from MongoDB documents.
 * @param {Array} buildings  – Building documents
 * @param {Array} roads      – Road documents
 * @returns {Graph}
 */
export function buildGraphFromDB(buildings, roads) {
  const graph = new Graph();

  // Add every campus building as a node
  buildings.forEach((b) => graph.addNode(b.name));

  // Add every road as a bidirectional weighted edge
  roads.forEach((r) => {
    graph.addEdge(r.from, r.to, r.distance, r.blocked, r.wheelchairAccessible, r.congestion);
  });

  return graph;
}
