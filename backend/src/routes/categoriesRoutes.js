import { Router } from 'express';
import { body, param } from 'express-validator';
import * as categoriesController from '../controllers/categoriesController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/', categoriesController.listCategories);

router.post(
  '/',
  authRequired,
  roleRequired('admin'),
  [
    body('name_id').trim().notEmpty().withMessage('Nama kategori (ID) wajib diisi.'),
    body('name_en').trim().notEmpty().withMessage('Nama kategori (EN) wajib diisi.'),
    validateRequest,
  ],
  categoriesController.createCategory
);

router.put(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }),
    body('name_id').trim().notEmpty().withMessage('Nama kategori (ID) wajib diisi.'),
    body('name_en').trim().notEmpty().withMessage('Nama kategori (EN) wajib diisi.'),
    validateRequest,
  ],
  categoriesController.updateCategory
);

router.delete(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }), validateRequest],
  categoriesController.deleteCategory
);

export default router;
