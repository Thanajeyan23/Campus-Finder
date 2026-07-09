import db, { save } from '../db/connection.js';

/** sql.js helper — SELECT all rows as plain objects */
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  const rows = [];
  stmt.bind(params);
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

/** sql.js helper — run INSERT/UPDATE/DELETE and return changes count */
function runWrite(sql, params = []) {
  db.run(sql, params);
  // sql.js doesn't expose affectedRows directly; check via a SELECT
  return db.getRowsModified();
}

function normaliseRoad(row) {
  return {
    id:                   row.id,
    from:                 row.from_building,
    to:                   row.to_building,
    distance:             row.distance,
    blocked:              row.blocked === 1,
    wheelchairAccessible: row.wheelchair_accessible === 1,
    congestion:           row.congestion,
  };
}

/** GET /api/roads */
export const getRoads = (_req, res, next) => {
  try {
    const rows = queryAll('SELECT * FROM roads ORDER BY from_building ASC');
    res.json({ success: true, count: rows.length, data: rows.map(normaliseRoad) });
  } catch (err) {
    next(err);
  }
};

/** POST /api/roads/block */
export const blockRoad = (req, res, next) => {
  try {
    const { from, to } = req.body;
    if (!from || !to)
      return res.status(400).json({ success: false, message: '"from" and "to" are required.' });

    const changed = runWrite(
      `UPDATE roads SET blocked = 1
       WHERE (from_building = ? AND to_building = ?)
          OR (from_building = ? AND to_building = ?)`,
      [from, to, to, from]
    );

    if (changed === 0)
      return res.status(404).json({ success: false, message: `Road "${from}" ↔ "${to}" not found.` });

    save();
    res.json({ success: true, message: `Road "${from}" ↔ "${to}" has been blocked.` });
  } catch (err) {
    next(err);
  }
};

/** POST /api/roads/unblock */
export const unblockRoad = (req, res, next) => {
  try {
    const { from, to } = req.body;
    if (!from || !to)
      return res.status(400).json({ success: false, message: '"from" and "to" are required.' });

    const changed = runWrite(
      `UPDATE roads SET blocked = 0
       WHERE (from_building = ? AND to_building = ?)
          OR (from_building = ? AND to_building = ?)`,
      [from, to, to, from]
    );

    if (changed === 0)
      return res.status(404).json({ success: false, message: `Road "${from}" ↔ "${to}" not found.` });

    save();
    res.json({ success: true, message: `Road "${from}" ↔ "${to}" has been unblocked.` });
  } catch (err) {
    next(err);
  }
};

/** POST /api/roads/congestion */
export const setCongestion = (req, res, next) => {
  try {
    const { from, to, level } = req.body;
    if (!from || !to || level === undefined)
      return res.status(400).json({ success: false, message: '"from", "to", and "level" are required.' });

    const parsed = parseInt(level, 10);
    if (parsed < 1 || parsed > 5)
      return res.status(400).json({ success: false, message: '"level" must be between 1 and 5.' });

    const changed = runWrite(
      `UPDATE roads SET congestion = ?
       WHERE (from_building = ? AND to_building = ?)
          OR (from_building = ? AND to_building = ?)`,
      [parsed, from, to, to, from]
    );

    if (changed === 0)
      return res.status(404).json({ success: false, message: `Road "${from}" ↔ "${to}" not found.` });

    save();
    res.json({ success: true, message: `Congestion set to ${parsed} for "${from}" ↔ "${to}".` });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/roads/add
 * Body: { from, to, distance, wheelchairAccessible }
 */
export const createRoad = (req, res, next) => {
  try {
    const { from, to, distance, wheelchairAccessible } = req.body;

    if (!from || !to || distance === undefined) {
      return res.status(400).json({ success: false, message: '"from", "to", and "distance" are required.' });
    }

    if (from === to) {
      return res.status(400).json({ success: false, message: 'Source and destination buildings cannot be the same.' });
    }

    // Verify buildings exist
    const verifyStmt = db.prepare('SELECT id FROM buildings WHERE name = ?');
    verifyStmt.bind([from]);
    const fromExist = verifyStmt.step() ? verifyStmt.getAsObject() : null;
    verifyStmt.bind([to]);
    const toExist = verifyStmt.step() ? verifyStmt.getAsObject() : null;
    verifyStmt.free();

    if (!fromExist || !toExist) {
      return res.status(400).json({ success: false, message: 'Both buildings must exist in the campus navigator database.' });
    }

    // Check if road already exists in either direction
    const checkStmt = db.prepare(`
      SELECT id FROM roads
      WHERE (from_building = ? AND to_building = ?)
         OR (from_building = ? AND to_building = ?)
    `);
    checkStmt.bind([from, to, to, from]);
    const existing = checkStmt.step() ? checkStmt.getAsObject() : null;
    checkStmt.free();

    if (existing) {
      return res.status(400).json({ success: false, message: `A road connection between "${from}" and "${to}" already exists.` });
    }

    const dist = parseInt(distance, 10);
    const wc = wheelchairAccessible ? 1 : 0;

    db.run(
      `INSERT INTO roads (from_building, to_building, distance, wheelchair_accessible)
       VALUES (?, ?, ?, ?)`,
      [from, to, dist, wc]
    );

    save();

    res.json({
      success: true,
      message: `Road connection between "${from}" and "${to}" created successfully.`,
      data: { from, to, distance: dist, wheelchairAccessible: wc === 1, blocked: false, congestion: 1 }
    });
  } catch (err) {
    next(err);
  }
};

