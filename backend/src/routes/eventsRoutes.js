import { Router } from 'express';
import { body, param } from 'express-validator';
import * as eventsController from '../controllers/eventsController.js';
import { authRequired, optionalAuth } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { uploadPoster } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const eventBodyValidators = [
  body('title').trim().notEmpty().withMessage('Judul kegiatan wajib diisi.'),
  body('theme').trim().notEmpty().withMessage('Tema kegiatan wajib diisi.'),
  body('description').trim().notEmpty().withMessage('Deskripsi kegiatan wajib diisi.'),
  body('category_id').isInt({ min: 1 }).withMessage('Kategori tidak valid.'),
  body('event_date').isISO8601().withMessage('Format tanggal kegiatan tidak valid.'),
  body('start_time').trim().notEmpty().withMessage('Jam mulai wajib diisi.'),
  body('end_time').trim().notEmpty().withMessage('Jam selesai wajib diisi.'),
  body('location').trim().notEmpty().withMessage('Lokasi wajib diisi.'),
  body('fee').optional().isFloat({ min: 0 }).withMessage('Biaya tidak boleh negatif.'),
  body('quota').isInt({ min: 1 }).withMessage('Kuota minimal 1 peserta.'),
  body('status').optional().isIn(['draft', 'published', 'closed']),
];

router.get('/', optionalAuth, eventsController.listEvents);

router.delete(
  '/speakers/:assignmentId',
  authRequired,
  roleRequired('admin'),
  [param('assignmentId').isInt({ min: 1 }), validateRequest],
  eventsController.removeEventSpeakerAssignment
);

router.get(
  '/:id',
  optionalAuth,
  [param('id').isInt({ min: 1 }), validateRequest],
  eventsController.getEventById
);

router.get(
  '/:id/reviews',
  [param('id').isInt({ min: 1 }), validateRequest],
  eventsController.getEventReviews
);

router.get(
  '/:id/speakers',
  [param('id').isInt({ min: 1 }), validateRequest],
  eventsController.getEventSpeakers
);

router.post(
  '/',
  authRequired,
  roleRequired('admin'),
  uploadPoster('poster'),
  [...eventBodyValidators, validateRequest],
  eventsController.createEvent
);

router.put(
  '/:id',
  authRequired,
  roleRequired('admin'),
  uploadPoster('poster'),
  [param('id').isInt({ min: 1 }), ...eventBodyValidators, validateRequest],
  eventsController.updateEvent
);

router.delete(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }), validateRequest],
  eventsController.deleteEvent
);

router.put(
  '/:id/speakers',
  authRequired,
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('speakers').isArray().withMessage('Field speakers harus berupa array.'),
    body('speakers.*.speaker_id').isInt({ min: 1 }),
    body('speakers.*.role').isIn(['narasumber', 'moderator', 'panitia']),
    validateRequest,
  ],
  eventsController.setEventSpeakers
);

router.post(
  '/:id/speakers',
  authRequired,
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('speaker_id').isInt({ min: 1 }),
    body('role').optional().isIn(['narasumber', 'moderator', 'panitia']),
    validateRequest,
  ],
  eventsController.assignSingleEventSpeaker
);

export default router;
