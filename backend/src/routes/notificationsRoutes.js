import { Router } from 'express';
import { param } from 'express-validator';
import * as notificationsController from '../controllers/notificationsController.js';
import { authRequired } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authRequired);

router.get('/me', notificationsController.getMyNotifications);
router.put('/read-all', notificationsController.markAllAsRead);
router.put(
  '/:id/read',
  [param('id').isInt({ min: 1 }), validateRequest],
  notificationsController.markAsRead
);

export default router;
