import { pool } from '../config/db.js';
import { removeStoredUpload } from '../middleware/upload.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

export async function listSpeakers(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const { page, limit, offset } = parsePagination(req.query, 50, 1000);

    const where = [];
    const params = [];
    if (search) {
      const q = `%${search}%`;
      where.push('(name LIKE ? OR institution LIKE ? OR position LIKE ?)');
      params.push(q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM speakers ${whereSql}`,
      params
    );

    const [speakers] = await pool.query(
      `SELECT id, name, photo, institution, position, bio FROM speakers ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    if (speakers.length === 0) {
      return sendSuccess(res, [], 200, buildMeta(page, limit, total));
    }

    const speakerIds = speakers.map((s) => s.id);
    const [assignments] = await pool.query(
      `SELECT es.id, es.event_id, es.speaker_id, es.role,
              e.title AS event_title, e.event_date AS event_date, e.status AS event_status,
              e.is_online AS event_is_online, e.location AS event_location
       FROM event_speakers es
       INNER JOIN events e ON e.id = es.event_id
       WHERE es.speaker_id IN (?)
       ORDER BY e.event_date DESC`,
      [speakerIds]
    );

    const data = speakers.map((sp) => ({
      ...sp,
      events: assignments
        .filter((a) => a.speaker_id === sp.id)
        .map((a) => ({
          id: a.id,
          event_id: a.event_id,
          speaker_id: a.speaker_id,
          role: a.role,
          event: {
            id: a.event_id,
            title: a.event_title,
            event_date: a.event_date,
            status: a.event_status,
            is_online: Boolean(a.event_is_online),
            location: a.event_location,
          },
        })),
    }));

    return sendSuccess(res, data, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function getSpeakerById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      'SELECT id, name, photo, institution, position, bio FROM speakers WHERE id = ? LIMIT 1',
      [id]
    );
    if (!rows[0]) {
      throw new AppError('Narasumber tidak ditemukan.', 404, 'SPEAKER_NOT_FOUND');
    }

    const [assignments] = await pool.query(
      `SELECT es.id, es.event_id, es.speaker_id, es.role,
              e.title AS event_title, e.event_date AS event_date, e.status AS event_status
       FROM event_speakers es
       INNER JOIN events e ON e.id = es.event_id
       WHERE es.speaker_id = ?
       ORDER BY e.event_date DESC`,
      [id]
    );

    return sendSuccess(res, {
      ...rows[0],
      events: assignments.map((a) => ({
        id: a.id,
        event_id: a.event_id,
        speaker_id: a.speaker_id,
        role: a.role,
        event: {
          id: a.event_id,
          title: a.event_title,
          event_date: a.event_date,
          status: a.event_status,
        },
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createSpeaker(req, res, next) {
  try {
    const { name, institution, position, bio } = req.body;
    const photo = req.file ? `/uploads/speakers/${req.file.filename}` : null;

    const [result] = await pool.query(
      'INSERT INTO speakers (name, photo, institution, position, bio) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), photo, institution.trim(), position.trim(), bio.trim()]
    );

    const [rows] = await pool.query('SELECT * FROM speakers WHERE id = ?', [result.insertId]);
    return sendSuccess(res, { ...rows[0], events: [] }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateSpeaker(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { name, institution, position, bio } = req.body;

    const [existing] = await pool.query('SELECT * FROM speakers WHERE id = ? LIMIT 1', [id]);
    if (!existing[0]) {
      throw new AppError('Narasumber tidak ditemukan.', 404, 'SPEAKER_NOT_FOUND');
    }

    const nextPhoto = req.file ? `/uploads/speakers/${req.file.filename}` : existing[0].photo;

    await pool.query(
      'UPDATE speakers SET name = ?, photo = ?, institution = ?, position = ?, bio = ? WHERE id = ?',
      [name.trim(), nextPhoto, institution.trim(), position.trim(), bio.trim(), id]
    );

    if (req.file && existing[0].photo) {
      removeStoredUpload(existing[0].photo);
    }

    const [rows] = await pool.query('SELECT * FROM speakers WHERE id = ?', [id]);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteSpeaker(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [existing] = await pool.query('SELECT photo FROM speakers WHERE id = ? LIMIT 1', [id]);
    if (!existing[0]) {
      throw new AppError('Narasumber tidak ditemukan.', 404, 'SPEAKER_NOT_FOUND');
    }

    await pool.query('DELETE FROM speakers WHERE id = ?', [id]);
    if (existing[0].photo) {
      removeStoredUpload(existing[0].photo);
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}
