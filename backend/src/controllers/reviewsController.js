import { pool } from '../config/db.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

export async function createOrUpdateReview(req, res, next) {
  try {
    const userId = req.user.id;
    const eventId = Number(req.body.event_id);
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();

    const [regRows] = await pool.query(
      'SELECT id, attendance FROM registrations WHERE user_id = ? AND event_id = ? LIMIT 1',
      [userId, eventId]
    );
    const reg = regRows[0];
    if (!reg || reg.attendance !== 'hadir') {
      throw new AppError(
        'Ulasan hanya dapat diberikan oleh peserta yang hadir pada kegiatan ini.',
        403,
        'ATTENDANCE_REQUIRED'
      );
    }

    await pool.query(
      `INSERT INTO reviews (user_id, event_id, rating, comment)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), created_at = NOW()`,
      [userId, eventId, rating, comment]
    );

    const [rows] = await pool.query(
      'SELECT * FROM reviews WHERE user_id = ? AND event_id = ? LIMIT 1',
      [userId, eventId]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return next(err);
  }
}

export async function getMyReviews(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM reviews WHERE user_id = ? ORDER BY created_at DESC, id DESC',
      [req.user.id]
    );
    return sendSuccess(res, rows);
  } catch (err) {
    return next(err);
  }
}

export async function listReviews(req, res, next) {
  try {
    const { event_id, rating, search } = req.query;
    const { page, limit, offset } = parsePagination(req.query, 50, 1000);

    const where = [];
    const params = [];

    if (event_id && event_id !== 'all') {
      where.push('rv.event_id = ?');
      params.push(Number(event_id));
    }
    if (rating && rating !== 'all') {
      where.push('rv.rating = ?');
      params.push(Number(rating));
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where.push('(rv.comment LIKE ? OR u.name LIKE ? OR e.title LIKE ?)');
      params.push(q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const baseJoin = `
      FROM reviews rv
      INNER JOIN users u ON u.id = rv.user_id
      INNER JOIN events e ON e.id = rv.event_id
    `;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total ${baseJoin} ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT rv.*, u.name AS user_name, u.institution AS user_institution, e.title AS event_title
       ${baseJoin} ${whereSql}
       ORDER BY rv.created_at DESC, rv.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const data = rows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      event_id: r.event_id,
      rating: r.rating,
      comment: r.comment,
      created_at: r.created_at,
      user: {
        id: r.user_id,
        name: r.user_name,
        institution: r.user_institution,
      },
      event: {
        id: r.event_id,
        title: r.event_title,
      },
    }));

    return sendSuccess(res, data, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM reviews WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new AppError('Ulasan tidak ditemukan.', 404, 'REVIEW_NOT_FOUND');
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}
