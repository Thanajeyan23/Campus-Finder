import { Router } from 'express';
import { blockRoad, unblockRoad, getRoads, setCongestion, createRoad } from '../controllers/roadController.js';

const router = Router();

// GET  /api/roads
router.get('/', getRoads);

// POST /api/roads/block
router.post('/block', blockRoad);

// POST /api/roads/unblock
router.post('/unblock', unblockRoad);

// POST /api/roads/congestion
router.post('/congestion', setCongestion);

// POST /api/roads/add
router.post('/add', createRoad);

export default router;
