import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Response interceptor — extract data or throw structured error ──────────
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

// ── Buildings ─────────────────────────────────────────────────────────────
export const fetchBuildings = () => api.get('/buildings');

// ── Roads ─────────────────────────────────────────────────────────────────
export const fetchRoads = () => api.get('/roads');

export const blockRoad = (from, to) =>
  api.post('/roads/block', { from, to });

export const unblockRoad = (from, to) =>
  api.post('/roads/unblock', { from, to });

export const setCongestion = (from, to, level) =>
  api.post('/roads/congestion', { from, to, level });

// ── Route ─────────────────────────────────────────────────────────────────
export const fetchRoute = (from, to, wheelchair = false) =>
  api.get('/route', { params: { from, to, wheelchair } });

// ── Nearest ───────────────────────────────────────────────────────────────
export const fetchNearest = (from, category, wheelchair = false) =>
  api.get('/nearest', { params: { from, category, wheelchair } });

// ── Evacuation ────────────────────────────────────────────────────────────
export const fetchEvacuate = (from, danger, wheelchair = false) =>
  api.get('/evacuate', { params: { from, danger, wheelchair } });

// ── Admin Add operations ──────────────────────────────────────────────────
export const addBuilding = (buildingData) =>
  api.post('/buildings', buildingData);

export const addRoad = (roadData) =>
  api.post('/roads/add', roadData);

export default api;
