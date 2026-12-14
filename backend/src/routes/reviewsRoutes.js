import { Router } from 'express';
import { body, param } from 'express-validator';
import * as reviewsController from '../controllers/reviewsController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authRequired);

router.post(
  '/',
  [
    body('event_id').isInt({ min: 1 }).withMessage('Kegiatan wajib dipilih.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating harus antara 1 sampai 5.'),
    body('comment').trim().isLength({ min: 5 }).withMessage('Komentar minimal 5 karakter.'),
    validateRequest,
  ],
  reviewsController.createOrUpdateReview
);

router.get('/me', reviewsController.getMyReviews);

router.get('/', roleRequired('admin'), reviewsController.listReviews);

router.delete(
  '/:id',
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }), validateRequest],
  reviewsController.deleteReview
);

export default router;
