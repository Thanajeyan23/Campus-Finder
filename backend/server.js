import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';

dotenv.config();

// Import db first so the SQLite file is opened before routes use it
import './db/connection.js';

import buildingRoutes from './routes/buildings.js';
import roadRoutes     from './routes/roads.js';
import routeRoutes    from './routes/route.js';

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/buildings', buildingRoutes);
app.use('/api/roads',     roadRoutes);
app.use('/api',           routeRoutes);

// ── Health check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', db: 'SQLite', timestamp: new Date() })
);

// ── Global error handler ────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () =>
  console.log(`🚀  Backend running on http://localhost:${PORT}`)
);

export default app;
