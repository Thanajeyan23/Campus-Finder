import db, { save } from '../db/connection.js';

/**
 * sql.js helper — run a SELECT and return all rows as plain objects.
 * sql.js returns { columns: [...], values: [[...], ...] } — we zip them.
 */
function queryAll(sql, params = []) {
  const stmt    = db.prepare(sql);
  const results = [];
  stmt.bind(params);
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

/**
 * GET /api/buildings
 */
export const getBuildings = (_req, res, next) => {
  try {
    const rows = queryAll('SELECT * FROM buildings ORDER BY name ASC');
    res.json({ success: true, count: rows.length, data: rows.map(normaliseBuilding) });
  } catch (err) {
    next(err);
  }
};

export function normaliseBuilding(row) {
  return {
    id:              row.id,
    name:            row.name,
    category:        row.category,
    latitude:        row.latitude,
    longitude:       row.longitude,
    svgX:            row.svg_x,
    svgY:            row.svg_y,
    isEmergencyExit: row.is_emergency_exit === 1,
    description:     row.description,
  };
}

export { queryAll };

/**
 * POST /api/buildings
 * Body: { name, category, latitude, longitude, svgX, svgY, isEmergencyExit, description }
 */
export const createBuilding = (req, res, next) => {
  try {
    const { name, category, latitude, longitude, svgX, svgY, isEmergencyExit, description } = req.body;

    if (!name || !category || svgX === undefined || svgY === undefined) {
      return res.status(400).json({ success: false, message: 'Name, Category, SVG X, and SVG Y coordinates are required.' });
    }

    // Check if building already exists
    const checkStmt = db.prepare('SELECT id FROM buildings WHERE name = ?');
    checkStmt.bind([name]);
    const existing = checkStmt.step() ? checkStmt.getAsObject() : null;
    checkStmt.free();

    if (existing) {
      return res.status(400).json({ success: false, message: `Building "${name}" already exists.` });
    }

    const lat = latitude ? parseFloat(latitude) : 0;
    const lng = longitude ? parseFloat(longitude) : 0;
    const x = parseInt(svgX, 10);
    const y = parseInt(svgY, 10);
    const isExit = isEmergencyExit ? 1 : 0;
    const desc = description || '';

    db.run(
      `INSERT INTO buildings (name, category, latitude, longitude, svg_x, svg_y, is_emergency_exit, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, category, lat, lng, x, y, isExit, desc]
    );

    save();

    const newBuilding = {
      name,
      category,
      latitude: lat,
      longitude: lng,
      svgX: x,
      svgY: y,
      isEmergencyExit: isExit === 1,
      description: desc
    };

    res.json({ success: true, message: `Building "${name}" created successfully.`, data: newBuilding });
  } catch (err) {
    next(err);
  }
};

