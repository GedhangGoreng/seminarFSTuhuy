import { Router } from 'express';
import { body, param } from 'express-validator';
import * as speakersController from '../controllers/speakersController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { uploadSpeakerPhoto } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/', speakersController.listSpeakers);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }), validateRequest],
  speakersController.getSpeakerById
);

router.post(
  '/',
  authRequired,
  roleRequired('admin'),
  uploadSpeakerPhoto('photo'),
  [
    body('name').trim().notEmpty().withMessage('Nama narasumber wajib diisi.'),
    body('institution').trim().notEmpty().withMessage('Institusi wajib diisi.'),
    body('position').trim().notEmpty().withMessage('Jabatan wajib diisi.'),
    body('bio').trim().notEmpty().withMessage('Profil singkat wajib diisi.'),
    validateRequest,
  ],
  speakersController.createSpeaker
);

router.put(
  '/:id',
  authRequired,
  roleRequired('admin'),
  uploadSpeakerPhoto('photo'),
  [
    param('id').isInt({ min: 1 }),
    body('name').trim().notEmpty().withMessage('Nama narasumber wajib diisi.'),
    body('institution').trim().notEmpty().withMessage('Institusi wajib diisi.'),
    body('position').trim().notEmpty().withMessage('Jabatan wajib diisi.'),
    body('bio').trim().notEmpty().withMessage('Profil singkat wajib diisi.'),
    validateRequest,
  ],
  speakersController.updateSpeaker
);

router.delete(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }), validateRequest],
  speakersController.deleteSpeaker
);

export default router;
