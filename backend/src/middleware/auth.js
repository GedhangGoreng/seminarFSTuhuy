import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { sendError } from '../utils/response.js';

const SAFE_USER_COLS =
  'id, name, nim_nip, email, phone, institution, role, is_active, created_at';

export async function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return sendError(res, 'Autentikasi diperlukan.', 401, undefined, 'UNAUTHORIZED');
    }

    const token = header.slice(7).trim();
    if (!token) {
      return sendError(res, 'Token tidak valid.', 401, undefined, 'UNAUTHORIZED');
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [decoded.id]
    );

    const user = rows[0];
    if (!user) {
      return sendError(res, 'Pengguna tidak ditemukan.', 401, undefined, 'UNAUTHORIZED');
    }
    if (!user.is_active) {
      return sendError(
        res,
        'Akun Anda telah dinonaktifkan oleh admin.',
        403,
        undefined,
        'ACCOUNT_INACTIVE'
      );
    }

    req.user = user;
    return next();
  } catch (err) {
    return sendError(res, 'Sesi tidak valid atau telah berakhir.', 401, undefined, 'UNAUTHORIZED');
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return next();
    const token = header.slice(7).trim();
    if (!token) return next();
    const decoded = jwt.verify(token, env.jwt.secret);
    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? AND is_active = 1 LIMIT 1`,
      [decoded.id]
    );
    if (rows[0]) req.user = rows[0];
  } catch {
    // Ignore invalid optional token for public endpoints
  }
  return next();
}
