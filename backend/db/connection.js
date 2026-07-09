/**
 * SQLite Database — powered by sql.js (pure JavaScript, zero installation)
 *
 * sql.js compiles SQLite to WebAssembly so it runs in any Node.js
 * environment without Visual Studio or native build tools.
 *
 * Data is persisted by reading/writing a binary .db file on disk.
 * All reads/writes go through the in-memory Database object;
 * the `save()` helper flushes changes back to the file.
 */

import initSqlJs from 'sql.js';
import fs        from 'fs';
import path      from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH   = path.resolve(__dirname, '..', process.env.DB_PATH || 'campus_navigator.db');

// Initialise sql.js (returns a Promise — called once at startup)
const SQL = await initSqlJs();

// Load existing DB file if it exists, otherwise start empty
const fileBuffer = fs.existsSync(DB_PATH) ? fs.readFileSync(DB_PATH) : null;
const db = fileBuffer ? new SQL.Database(fileBuffer) : new SQL.Database();

/**
 * Persist the current in-memory database back to the .db file.
 * Must be called after any INSERT / UPDATE / DELETE.
 */
export function save() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

console.log(`✅  SQLite (sql.js) ready → ${DB_PATH}`);

export default db;
