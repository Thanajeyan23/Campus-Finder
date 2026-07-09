/**
 * Seed Script — sql.js version
 * Run with:  npm run seed
 *
 * Creates the campus_navigator.db file and populates
 * 12 buildings + 25 roads.
 */

import initSqlJs from 'sql.js';
import fs        from 'fs';
import path      from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config({ path: new URL('../.env', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1') });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH   = path.resolve(__dirname, '..', process.env.DB_PATH || 'campus_navigator.db');

const SQL = await initSqlJs();
const db  = new SQL.Database();   // start fresh in-memory

// ── Create tables ─────────────────────────────────────────────────────────────
db.run(`
  CREATE TABLE IF NOT EXISTS buildings (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT    NOT NULL UNIQUE,
    category          TEXT    NOT NULL,
    latitude          REAL    DEFAULT 0,
    longitude         REAL    DEFAULT 0,
    svg_x             INTEGER NOT NULL,
    svg_y             INTEGER NOT NULL,
    is_emergency_exit INTEGER NOT NULL DEFAULT 0,
    description       TEXT
  );
`);

db.run(`
  CREATE TABLE IF NOT EXISTS roads (
    id                    INTEGER PRIMARY KEY AUTOINCREMENT,
    from_building         TEXT    NOT NULL,
    to_building           TEXT    NOT NULL,
    distance              INTEGER NOT NULL,
    blocked               INTEGER NOT NULL DEFAULT 0,
    wheelchair_accessible INTEGER NOT NULL DEFAULT 1,
    congestion            INTEGER NOT NULL DEFAULT 1,
    UNIQUE(from_building, to_building)
  );
`);
console.log('🏗   Tables created');

// ── Buildings ─────────────────────────────────────────────────────────────────
const BUILDINGS = [
  ['Library',        'library',  30.9081, 75.7011, 390, 280, 0, 'Central University Library — 5 floors.'],
  ['CSE Block',      'academic', 30.9095, 75.7035, 600, 170, 0, 'Computer Science & Engineering Dept.'],
  ['ECE Block',      'academic', 30.9088, 75.7040, 600, 310, 0, 'Electronics & Communication Dept.'],
  ['MBA Block',      'academic', 30.9075, 75.6990, 175, 185, 0, 'Management Studies Block.'],
  ['Hostel A',       'hostel',   30.9062, 75.6975, 110, 340, 0, 'Boys Hostel Block A — 500 seats.'],
  ['Hostel B',       'hostel',   30.9055, 75.6972, 110, 460, 0, 'Boys Hostel Block B — 500 seats.'],
  ['Main Canteen',   'canteen',  30.9070, 75.7008, 340, 430, 0, 'Main campus canteen — 2000+ students.'],
  ['ATM',            'atm',      30.9078, 75.7022, 490, 430, 0, 'SBI ATM — 24×7 service.'],
  ['Parking',        'parking',  30.9083, 75.7050, 700, 430, 0, 'Multi-level campus parking — 1000 vehicles.'],
  ['Medical Center', 'medical',  30.9090, 75.7005, 390, 100, 0, 'University Health Center — 24×7.'],
  ['Main Gate',      'gate',     30.9050, 75.7010, 390, 560, 0, 'University Main Entrance Gate.'],
  ['Emergency Exit', 'exit',     30.9095, 75.7060, 740, 100, 1, 'Campus Emergency Exit — always open.'],
];

const insertB = db.prepare(
  `INSERT INTO buildings (name,category,latitude,longitude,svg_x,svg_y,is_emergency_exit,description)
   VALUES (?,?,?,?,?,?,?,?)`
);
for (const b of BUILDINGS) insertB.run(b);
insertB.free();
console.log(`🏛   Inserted ${BUILDINGS.length} buildings`);

// ── Roads ─────────────────────────────────────────────────────────────────────
const ROADS = [
  ['Library',       'CSE Block',      120, 1],
  ['Library',       'MBA Block',      150, 1],
  ['Library',       'Medical Center', 100, 1],
  ['Library',       'Main Canteen',   130, 1],
  ['Library',       'Main Gate',      200, 1],
  ['Library',       'ATM',            160, 1],
  ['CSE Block',     'ECE Block',      100, 1],
  ['CSE Block',     'Emergency Exit', 180, 0],
  ['CSE Block',     'ATM',            150, 1],
  ['CSE Block',     'Medical Center', 140, 1],
  ['ECE Block',     'ATM',            120, 1],
  ['ECE Block',     'Parking',        130, 1],
  ['ECE Block',     'Emergency Exit', 220, 0],
  ['MBA Block',     'Hostel A',       120, 1],
  ['MBA Block',     'Medical Center', 100, 1],
  ['Hostel A',      'Hostel B',        80, 1],
  ['Hostel A',      'ATM',             90, 1],
  ['Hostel A',      'Main Canteen',   110, 1],
  ['Hostel B',      'Main Gate',      100, 1],
  ['Hostel B',      'Main Canteen',   120, 1],
  ['Main Canteen',  'ATM',             80, 1],
  ['Main Canteen',  'Main Gate',      120, 1],
  ['ATM',           'Parking',         60, 1],
  ['Parking',       'Emergency Exit', 200, 0],
  ['Medical Center','Emergency Exit', 150, 1],
];

const insertR = db.prepare(
  `INSERT INTO roads (from_building,to_building,distance,wheelchair_accessible)
   VALUES (?,?,?,?)`
);
for (const r of ROADS) insertR.run(r);
insertR.free();
console.log(`🛣   Inserted ${ROADS.length} roads`);

// ── Save to file ──────────────────────────────────────────────────────────────
const data = db.export();
fs.writeFileSync(DB_PATH, Buffer.from(data));
db.close();

console.log(`\n🎉  Seed complete!  Database saved to:\n    ${DB_PATH}`);
