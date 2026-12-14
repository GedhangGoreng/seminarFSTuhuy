import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

const SAFE_USER_COLS =
  'id, name, nim_nip, email, phone, institution, role, is_active, created_at';

export async function listUsers(req, res, next) {
  try {
    const { role, status, search } = req.query;
    const { page, limit, offset } = parsePagination(req.query, 20, 1000);

    const where = [];
    const params = [];

    if (role && role !== 'all') {
      where.push('role = ?');
      params.push(role);
    }
    if (status && status !== 'all') {
      where.push('is_active = ?');
      params.push(status === 'active' || status === '1' || status === 'true' ? 1 : 0);
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where.push('(name LIKE ? OR nim_nip LIKE ? OR email LIKE ? OR institution LIKE ?)');
      params.push(q, q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM users ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return sendSuccess(res, rows, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function getUserById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [Number(req.params.id)]
    );
    if (!rows[0]) {
      throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, nim_nip, email, phone, institution, password, role = 'peserta' } = req.body;
    const emailLower = String(email).trim().toLowerCase();

    const [dup] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [emailLower]);
    if (dup.length > 0) {
      throw new AppError('Email sudah digunakan.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, nim_nip, email, phone, institution, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [name.trim(), nim_nip.trim(), emailLower, phone.trim(), institution.trim(), passwordHash, role]
    );

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [result.insertId]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const { name, nim_nip, email, phone, institution } = req.body;
    const emailLower = String(email).trim().toLowerCase();

    const [existing] = await pool.query('SELECT id FROM users WHERE id = ? LIMIT 1', [userId]);
    if (!existing[0]) {
      throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }

    const [dup] = await pool.query(
      'SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1',
      [emailLower, userId]
    );
    if (dup.length > 0) {
      throw new AppError('Email sudah digunakan oleh akun lain.', 409, 'EMAIL_EXISTS');
    }

    await pool.query(
      `UPDATE users SET name = ?, nim_nip = ?, email = ?, phone = ?, institution = ? WHERE id = ?`,
      [name.trim(), nim_nip.trim(), emailLower, phone.trim(), institution.trim(), userId]
    );

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const userId = Number(req.params.id);
    if (userId === req.user.id) {
      throw new AppError('Tidak dapat menghapus akun sendiri.', 400, 'CANNOT_DELETE_SELF');
    }

    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [userId]);
    if (result.affectedRows === 0) {
      throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}

export async function changeUserRole(req, res, next) {
  try {
    const userId = Number(req.params.id);
    if (userId === req.user.id) {
      throw new AppError('Tidak dapat mengubah role akun sendiri.', 400, 'CANNOT_MODIFY_SELF');
    }

    const { role } = req.body;
    const [result] = await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
    if (result.affectedRows === 0) {
      throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function toggleUserActive(req, res, next) {
  try {
    const userId = Number(req.params.id);
    if (userId === req.user.id) {
      throw new AppError('Tidak dapat menonaktifkan akun sendiri.', 400, 'CANNOT_MODIFY_SELF');
    }

    const [existing] = await pool.query(
      'SELECT id, is_active FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    if (!existing[0]) {
      throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }

    const nextActive =
      req.body?.is_active !== undefined
        ? Number(Boolean(req.body.is_active))
        : existing[0].is_active
        ? 0
        : 1;

    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [nextActive, userId]);

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}
