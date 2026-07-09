import { Router } from 'express';
import { getRoute, getNearest, getEvacuate } from '../controllers/routeController.js';

const router = Router();

// GET /api/route?from=&to=&wheelchair=
router.get('/route', getRoute);

// GET /api/nearest?from=&category=&wheelchair=
router.get('/nearest', getNearest);

// GET /api/evacuate?from=&danger=&wheelchair=
router.get('/evacuate', getEvacuate);

export default router;
