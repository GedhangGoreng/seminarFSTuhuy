import { pool } from '../config/db.js';
import { AppError, sendSuccess } from '../utils/response.js';

export async function listSchedules(req, res, next) {
  try {
    const eventId = Number(req.query.event_id);
    if (!eventId) {
      throw new AppError('Parameter event_id wajib diisi.', 400, 'VALIDATION_ERROR');
    }

    const [rows] = await pool.query(
      `SELECT sc.*,
              sp.name AS sp_name, sp.photo AS sp_photo, sp.institution AS sp_institution, sp.position AS sp_position,
              md.name AS md_name, md.photo AS md_photo, md.institution AS md_institution, md.position AS md_position
       FROM schedules sc
       LEFT JOIN speakers sp ON sp.id = sc.speaker_id
       LEFT JOIN speakers md ON md.id = sc.moderator_id
       WHERE sc.event_id = ?
       ORDER BY sc.sort_order ASC, sc.id ASC`,
      [eventId]
    );

    const data = rows.map((sc) => ({
      id: sc.id,
      event_id: sc.event_id,
      start_time: sc.start_time,
      end_time: sc.end_time,
      session_title: sc.session_title,
      speaker_id: sc.speaker_id,
      moderator_id: sc.moderator_id,
      sort_order: sc.sort_order,
      speaker: sc.speaker_id
        ? {
            id: sc.speaker_id,
            name: sc.sp_name,
            photo: sc.sp_photo,
            institution: sc.sp_institution,
            position: sc.sp_position,
          }
        : null,
      moderator: sc.moderator_id
        ? {
            id: sc.moderator_id,
            name: sc.md_name,
            photo: sc.md_photo,
            institution: sc.md_institution,
            position: sc.md_position,
          }
        : null,
    }));

    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function createSchedule(req, res, next) {
  try {
    const {
      event_id,
      start_time,
      end_time,
      session_title,
      speaker_id = null,
      moderator_id = null,
      sort_order,
    } = req.body;

    let nextOrder = Number(sort_order) || 0;
    if (!nextOrder) {
      const [[{ maxOrder }]] = await pool.query(
        'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM schedules WHERE event_id = ?',
        [Number(event_id)]
      );
      nextOrder = Number(maxOrder) + 1;
    }

    const [result] = await pool.query(
      `INSERT INTO schedules (event_id, start_time, end_time, session_title, speaker_id, moderator_id, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(event_id),
        start_time,
        end_time,
        session_title.trim(),
        speaker_id ? Number(speaker_id) : null,
        moderator_id ? Number(moderator_id) : null,
        nextOrder,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM schedules WHERE id = ?', [result.insertId]);
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateSchedule(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [existing] = await pool.query('SELECT * FROM schedules WHERE id = ? LIMIT 1', [id]);
    if (!existing[0]) {
      throw new AppError('Jadwal tidak ditemukan.', 404, 'SCHEDULE_NOT_FOUND');
    }

    const {
      event_id = existing[0].event_id,
      start_time,
      end_time,
      session_title,
      speaker_id = null,
      moderator_id = null,
      sort_order = existing[0].sort_order,
    } = req.body;

    await pool.query(
      `UPDATE schedules
       SET event_id = ?, start_time = ?, end_time = ?, session_title = ?,
           speaker_id = ?, moderator_id = ?, sort_order = ?
       WHERE id = ?`,
      [
        Number(event_id),
        start_time,
        end_time,
        session_title.trim(),
        speaker_id ? Number(speaker_id) : null,
        moderator_id ? Number(moderator_id) : null,
        Number(sort_order) || existing[0].sort_order,
        id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM schedules WHERE id = ?', [id]);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteSchedule(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM schedules WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new AppError('Jadwal tidak ditemukan.', 404, 'SCHEDULE_NOT_FOUND');
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}

export async function reorderSchedules(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const eventId = Number(req.body.event_id);
    const orderedIds = Array.isArray(req.body.ordered_ids) ? req.body.ordered_ids : [];

    await conn.beginTransaction();
    for (let i = 0; i < orderedIds.length; i++) {
      await conn.query(
        'UPDATE schedules SET sort_order = ? WHERE id = ? AND event_id = ?',
        [i + 1, Number(orderedIds[i]), eventId]
      );
    }
    await conn.commit();
    return sendSuccess(res, { reordered: true });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}
