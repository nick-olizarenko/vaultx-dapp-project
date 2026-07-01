import { Router } from 'express';
import { getStatus } from '../controllers/status.controller.js';

const router = Router();

// GET /api/status — public PoC status / health check.
router.get('/status', getStatus);

export default router;
