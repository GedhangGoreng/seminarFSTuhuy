import { Router } from 'express';
import { body, param } from 'express-validator';
import * as schedulesController from '../controllers/schedulesController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/', schedulesController.listSchedules);

router.put(
  '/reorder',
  authRequired,
  roleRequired('admin'),
  [
    body('event_id').isInt({ min: 1 }),
    body('ordered_ids').isArray({ min: 1 }),
    validateRequest,
  ],
  schedulesController.reorderSchedules
);

router.post(
  '/',
  authRequired,
  roleRequired('admin'),
  [
    body('event_id').isInt({ min: 1 }).withMessage('Kegiatan wajib dipilih.'),
    body('start_time').trim().notEmpty().withMessage('Jam mulai wajib diisi.'),
    body('end_time').trim().notEmpty().withMessage('Jam selesai wajib diisi.'),
    body('session_title').trim().notEmpty().withMessage('Nama sesi wajib diisi.'),
    validateRequest,
  ],
  schedulesController.createSchedule
);

router.put(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('start_time').trim().notEmpty(),
    body('end_time').trim().notEmpty(),
    body('session_title').trim().notEmpty(),
    validateRequest,
  ],
  schedulesController.updateSchedule
);

router.delete(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }), validateRequest],
  schedulesController.deleteSchedule
);

export default router;
