import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/authController.js';
import { authRequired } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { sendError } from '../utils/response.js';

const router = Router();

// Simple in-memory rate limit on /auth/login (max 30 requests / minute per IP)
const loginAttempts = new Map();
function loginRateLimit(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxAttempts = 30;
  const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  loginAttempts.set(ip, entry);
  if (entry.count > maxAttempts) {
    return sendError(
      res,
      'Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit.',
      429,
      undefined,
      'RATE_LIMITED'
    );
  }
  return next();
}

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 3 }).withMessage('Nama minimal 3 karakter.'),
    body('nim_nip').trim().isLength({ min: 5 }).withMessage('NIM/NIP minimal 5 karakter.'),
    body('email').trim().isEmail().withMessage('Format email tidak valid.'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s()]{8,18}$/)
      .withMessage('Nomor telepon tidak valid (8-18 digit).'),
    body('institution').trim().notEmpty().withMessage('Institusi wajib diisi.'),
    body('password').isLength({ min: 6 }).withMessage('Kata sandi minimal 6 karakter.'),
    validateRequest,
  ],
  authController.register
);

router.post(
  '/login',
  loginRateLimit,
  [
    body('email').trim().isEmail().withMessage('Format email tidak valid.'),
    body('password').notEmpty().withMessage('Kata sandi wajib diisi.'),
    validateRequest,
  ],
  authController.login
);

router.get('/me', authRequired, authController.me);

router.put(
  '/profile',
  authRequired,
  [
    body('name').trim().isLength({ min: 3 }).withMessage('Nama minimal 3 karakter.'),
    body('nim_nip').trim().notEmpty().withMessage('NIM/NIP wajib diisi.'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s()]{8,18}$/)
      .withMessage('Nomor telepon tidak valid (8-18 digit).'),
    body('institution').trim().notEmpty().withMessage('Institusi wajib diisi.'),
    validateRequest,
  ],
  authController.updateProfile
);

router.put(
  '/password',
  authRequired,
  [
    body().custom((val) => {
      const cur = val?.currentPassword ?? val?.current_password;
      const nxt = val?.newPassword ?? val?.new_password;
      if (!cur) throw new Error('Kata sandi saat ini wajib diisi.');
      if (!nxt || String(nxt).length < 6) {
        throw new Error('Kata sandi baru minimal 6 karakter.');
      }
      return true;
    }),
    validateRequest,
  ],
  authController.changePassword
);

export default router;
