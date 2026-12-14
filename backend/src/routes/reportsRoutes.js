import { Router } from 'express';
import * as reportsController from '../controllers/reportsController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';

const router = Router();

router.get(
  '/participants',
  authRequired,
  roleRequired('admin'),
  reportsController.getParticipantsReport
);

export default router;
