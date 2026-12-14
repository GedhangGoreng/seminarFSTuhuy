import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';

const router = Router();

router.get('/public-stats', dashboardController.getPublicStats);
router.get('/stats', authRequired, roleRequired('admin'), dashboardController.getDashboardStats);

export default router;
