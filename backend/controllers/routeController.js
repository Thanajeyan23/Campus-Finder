import db                        from '../db/connection.js';
import { buildGraphFromDB }       from '../algorithms/graph.js';
import { dijkstra }               from '../algorithms/dijkstra.js';
import { bfsNearest }             from '../algorithms/bfs.js';
import { evacuate }               from '../algorithms/evacuation.js';

/** sql.js helper — SELECT all rows as plain objects */
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  const rows = [];
  stmt.bind(params);
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function loadGraph() {
  const buildingRows = queryAll('SELECT * FROM buildings');
  const roadRows     = queryAll('SELECT * FROM roads');

  const buildings = buildingRows.map((r) => ({
    name:            r.name,
    category:        r.category,
    svgX:            r.svg_x,
    svgY:            r.svg_y,
    isEmergencyExit: r.is_emergency_exit === 1,
  }));

  const roads = roadRows.map((r) => ({
    from:                 r.from_building,
    to:                   r.to_building,
    distance:             r.distance,
    blocked:              r.blocked === 1,
    wheelchairAccessible: r.wheelchair_accessible === 1,
    congestion:           r.congestion,
  }));

  const graph       = buildGraphFromDB(buildings, roads);
  const buildingMap = new Map(buildings.map((b) => [b.name, b]));
  return { graph, buildingMap };
}

/** GET /api/route?from=&to=&wheelchair= */
export const getRoute = (req, res, next) => {
  try {
    const { from, to, wheelchair } = req.query;
    if (!from || !to)
      return res.status(400).json({ success: false, message: '"from" and "to" are required.' });

    const { graph }      = loadGraph();
    const wheelchairOnly = wheelchair === 'true';
    const result         = dijkstra(graph, from, to, wheelchairOnly);

    if (result.error)
      return res.status(404).json({ success: false, message: result.error });

    res.json({
      success: true, from, to,
      path: result.path, distance: result.distance,
      walkingTimeMin: Math.ceil(result.distance / 80), wheelchairOnly,
    });
  } catch (err) { next(err); }
};

/** GET /api/nearest?from=&category=&wheelchair= */
export const getNearest = (req, res, next) => {
  try {
    const { from, category, wheelchair } = req.query;
    if (!from || !category)
      return res.status(400).json({ success: false, message: '"from" and "category" are required.' });

    const { graph, buildingMap } = loadGraph();
    const result = bfsNearest(graph, from, category.toLowerCase(), buildingMap, wheelchair === 'true');

    if (result.error)
      return res.status(404).json({ success: false, message: result.error });

    res.json({
      success: true, from, category,
      nearest: result.building, path: result.path,
      distance: result.distance, walkingTimeMin: Math.ceil(result.distance / 80),
    });
  } catch (err) { next(err); }
};

/** GET /api/evacuate?from=&danger=&wheelchair= */
export const getEvacuate = (req, res, next) => {
  try {
    const { from, danger, wheelchair } = req.query;
    if (!from || !danger)
      return res.status(400).json({ success: false, message: '"from" and "danger" are required.' });

    const { graph, buildingMap } = loadGraph();
    const result = evacuate(graph, from, danger, buildingMap, wheelchair === 'true');

    if (result.error)
      return res.status(404).json({ success: false, message: result.error });

    res.json({
      success: true, from, dangerBuilding: danger,
      exit: result.exit, path: result.path,
      distance: result.distance, walkingTimeMin: Math.ceil(result.distance / 80),
    });
  } catch (err) { next(err); }
};
