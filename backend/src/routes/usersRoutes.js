import { Router } from 'express';
import { body, param } from 'express-validator';
import * as usersController from '../controllers/usersController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authRequired, roleRequired('admin'));

router.get('/', usersController.listUsers);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }), validateRequest],
  usersController.getUserById
);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 3 }),
    body('nim_nip').trim().isLength({ min: 3 }),
    body('email').trim().isEmail(),
    body('phone').trim().notEmpty(),
    body('institution').trim().notEmpty(),
    body('password').isLength({ min: 6 }),
    body('role').optional().isIn(['admin', 'peserta']),
    validateRequest,
  ],
  usersController.createUser
);

router.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }),
    body('name').trim().notEmpty().withMessage('Nama wajib diisi.'),
    body('nim_nip').trim().notEmpty().withMessage('NIM/NIP wajib diisi.'),
    body('email').trim().isEmail().withMessage('Format email tidak valid.'),
    body('phone').trim().notEmpty().withMessage('Nomor telepon wajib diisi.'),
    body('institution').trim().notEmpty().withMessage('Institusi wajib diisi.'),
    validateRequest,
  ],
  usersController.updateUser
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }), validateRequest],
  usersController.deleteUser
);

router.patch(
  '/:id/role',
  [
    param('id').isInt({ min: 1 }),
    body('role').isIn(['admin', 'peserta']).withMessage('Role tidak valid.'),
    validateRequest,
  ],
  usersController.changeUserRole
);

router.patch(
  '/:id/active',
  [param('id').isInt({ min: 1 }), validateRequest],
  usersController.toggleUserActive
);

export default router;
