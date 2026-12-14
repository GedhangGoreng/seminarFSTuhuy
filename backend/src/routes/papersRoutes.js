import { Router } from 'express';
import { body, param } from 'express-validator';
import * as papersController from '../controllers/papersController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { uploadPaperPdf } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authRequired);

router.post(
  '/',
  uploadPaperPdf('file'),
  [
    body('registration_id').isInt({ min: 1 }).withMessage('Pendaftaran konferensi wajib dipilih.'),
    body('title').trim().isLength({ min: 5 }).withMessage('Judul makalah minimal 5 karakter.'),
    body('abstract').trim().isLength({ min: 20 }).withMessage('Abstrak minimal 20 karakter.'),
    body('keywords').trim().notEmpty().withMessage('Kata kunci wajib diisi.'),
    validateRequest,
  ],
  papersController.submitPaper
);

router.get('/me', papersController.getMyPapers);

router.put(
  '/:id',
  uploadPaperPdf('file'),
  [
    param('id').isInt({ min: 1 }),
    body('title').trim().isLength({ min: 5 }).withMessage('Judul makalah minimal 5 karakter.'),
    body('abstract').trim().isLength({ min: 20 }).withMessage('Abstrak minimal 20 karakter.'),
    body('keywords').trim().notEmpty().withMessage('Kata kunci wajib diisi.'),
    validateRequest,
  ],
  papersController.updatePaper
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }), validateRequest],
  papersController.deletePaper
);

router.get('/', roleRequired('admin'), papersController.listPapers);

router.patch(
  '/:id/status',
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('status')
      .isIn(['diterima', 'revisi', 'ditolak', 'menunggu'])
      .withMessage('Status makalah tidak valid.'),
    validateRequest,
  ],
  papersController.updatePaperStatus
);

router.get(
  '/:id/download',
  [param('id').isInt({ min: 1 }), validateRequest],
  papersController.downloadPaper
);

export default router;
