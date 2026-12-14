import { pool } from '../config/db.js';
import { AppError, sendSuccess } from '../utils/response.js';

export async function getMyNotifications(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC',
      [req.user.id]
    );
    const data = rows.map((n) => ({ ...n, is_read: Boolean(n.is_read) }));
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function markAsRead(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      throw new AppError('Notifikasi tidak ditemukan.', 404, 'NOTIFICATION_NOT_FOUND');
    }
    return sendSuccess(res, { updated: true });
  } catch (err) {
    return next(err);
  }
}

export async function markAllAsRead(req, res, next) {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    return sendSuccess(res, { updated: true });
  } catch (err) {
    return next(err);
  }
}
