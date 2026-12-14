import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError, sendSuccess } from '../utils/response.js';

const SAFE_USER_COLS =
  'id, name, nim_nip, email, phone, institution, role, is_active, created_at';

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export async function register(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { name, nim_nip, email, phone, institution, password } = req.body;
    const emailLower = String(email).trim().toLowerCase();

    await conn.beginTransaction();

    const [existing] = await conn.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [emailLower]
    );
    if (existing.length > 0) {
      throw new AppError(
        'Email sudah terdaftar. Silakan gunakan email lain.',
        409,
        'EMAIL_EXISTS'
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [insertRes] = await conn.query(
      `INSERT INTO users (name, nim_nip, email, phone, institution, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 'peserta', 1)`,
      [
        name.trim(),
        nim_nip.trim(),
        emailLower,
        phone.trim(),
        institution.trim(),
        passwordHash,
      ]
    );

    const userId = insertRes.insertId;

    await conn.query(
      `INSERT INTO notifications (user_id, title, message, is_read)
       VALUES (?, ?, ?, 0)`,
      [
        userId,
        'Selamat Datang di SIMPOSIUM FST',
        'Akun peserta Anda berhasil dibuat. Silakan jelajahi daftar seminar, workshop, dan konferensi kami.',
      ]
    );

    const [rows] = await conn.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );

    await conn.commit();

    const user = rows[0];
    const token = signToken(user);
    return sendSuccess(res, { token, user }, 201);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const emailLower = String(email).trim().toLowerCase();

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS}, password_hash FROM users WHERE email = ? LIMIT 1`,
      [emailLower]
    );

    const userRecord = rows[0];
    if (!userRecord) {
      throw new AppError('Email atau kata sandi salah.', 401, 'INVALID_CREDENTIALS');
    }

    const match = await bcrypt.compare(password, userRecord.password_hash);
    if (!match) {
      throw new AppError('Email atau kata sandi salah.', 401, 'INVALID_CREDENTIALS');
    }

    if (!userRecord.is_active) {
      throw new AppError(
        'Akun Anda dinonaktifkan oleh admin. Hubungi panitia.',
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    const { password_hash: _, ...safeUser } = userRecord;
    const token = signToken(safeUser);
    return sendSuccess(res, { token, user: safeUser });
  } catch (err) {
    return next(err);
  }
}

export async function me(req, res) {
  return sendSuccess(res, req.user);
}

export async function updateProfile(req, res, next) {
  try {
    const { name, nim_nip, phone, institution } = req.body;
    await pool.query(
      `UPDATE users SET name = ?, nim_nip = ?, phone = ?, institution = ? WHERE id = ?`,
      [name.trim(), nim_nip.trim(), phone.trim(), institution.trim(), req.user.id]
    );

    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLS} FROM users WHERE id = ? LIMIT 1`,
      [req.user.id]
    );
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const currentPassword = req.body.currentPassword ?? req.body.current_password;
    const newPassword = req.body.newPassword ?? req.body.new_password;

    const [rows] = await pool.query(
      'SELECT password_hash FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    if (!rows[0]) {
      throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }

    const match = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!match) {
      throw new AppError('Kata sandi saat ini tidak sesuai.', 400, 'WRONG_CURRENT_PASSWORD');
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
      nextHash,
      req.user.id,
    ]);

    return sendSuccess(res, { updated: true });
  } catch (err) {
    return next(err);
  }
}
