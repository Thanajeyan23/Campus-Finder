import { Router } from 'express';
import { getBuildings, createBuilding } from '../controllers/buildingController.js';

const router = Router();

// GET /api/buildings
router.get('/', getBuildings);

// POST /api/buildings
router.post('/', createBuilding);

export default router;
