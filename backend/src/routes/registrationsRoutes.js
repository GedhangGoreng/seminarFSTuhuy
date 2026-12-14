import { Router } from 'express';
import { body, param } from 'express-validator';
import * as registrationsController from '../controllers/registrationsController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { uploadPaymentProof } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authRequired);

router.post(
  '/',
  uploadPaymentProof('payment_proof'),
  [
    body('event_id').isInt({ min: 1 }).withMessage('ID kegiatan wajib diisi.'),
    validateRequest,
  ],
  registrationsController.registerToEvent
);

router.get('/me', registrationsController.getMyRegistrations);

router.put(
  '/:id/payment',
  uploadPaymentProof('payment_proof'),
  [param('id').isInt({ min: 1 }), validateRequest],
  registrationsController.reuploadPayment
);

router.get('/', roleRequired('admin'), registrationsController.listRegistrations);

router.patch(
  '/:id/status',
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('status').isIn(['menunggu', 'diterima', 'ditolak']).withMessage('Status tidak valid.'),
    validateRequest,
  ],
  registrationsController.updateRegistrationStatus
);

router.patch(
  '/:id/payment',
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('payment_status')
      .isIn(['belum', 'menunggu', 'valid', 'ditolak'])
      .withMessage('Status pembayaran tidak valid.'),
    validateRequest,
  ],
  registrationsController.updateRegistrationPayment
);

router.patch(
  '/:id/attendance',
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('attendance')
      .isIn(['belum', 'hadir', 'tidak_hadir'])
      .withMessage('Status kehadiran tidak valid.'),
    validateRequest,
  ],
  registrationsController.updateRegistrationAttendance
);

export default router;
