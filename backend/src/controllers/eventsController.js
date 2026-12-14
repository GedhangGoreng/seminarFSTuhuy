import { pool } from '../config/db.js';
import { removeStoredUpload } from '../middleware/upload.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

async function hydrateEvents(eventRows) {
  if (!eventRows || eventRows.length === 0) return [];
  const eventIds = eventRows.map((e) => e.id);

  const [catRows] = await pool.query('SELECT id, name_id, name_en FROM categories');
  const catMap = new Map(catRows.map((c) => [c.id, c]));

  const [regCounts] = await pool.query(
    `SELECT event_id, COUNT(*) AS cnt
     FROM registrations
     WHERE event_id IN (?) AND status != 'ditolak'
     GROUP BY event_id`,
    [eventIds]
  );
  const regMap = new Map(regCounts.map((r) => [r.event_id, Number(r.cnt)]));

  const [reviewStats] = await pool.query(
    `SELECT event_id, COUNT(*) AS cnt, AVG(rating) AS avg_rating
     FROM reviews
     WHERE event_id IN (?)
     GROUP BY event_id`,
    [eventIds]
  );
  const revMap = new Map(
    reviewStats.map((r) => [
      r.event_id,
      {
        count: Number(r.cnt),
        avg: r.avg_rating ? Number(Number(r.avg_rating).toFixed(1)) : 0,
      },
    ])
  );

  const [esRows] = await pool.query(
    `SELECT es.id, es.event_id, es.speaker_id, es.role,
            s.name, s.photo, s.institution, s.position, s.bio
     FROM event_speakers es
     INNER JOIN speakers s ON s.id = es.speaker_id
     WHERE es.event_id IN (?)
     ORDER BY es.id ASC`,
    [eventIds]
  );

  return eventRows.map((ev) => {
    const regCount = regMap.get(ev.id) || 0;
    const rev = revMap.get(ev.id) || { count: 0, avg: 0 };
    const assigned = esRows
      .filter((es) => es.event_id === ev.id)
      .map((es) => ({
        id: es.id,
        event_id: es.event_id,
        speaker_id: es.speaker_id,
        role: es.role,
        speaker: {
          id: es.speaker_id,
          name: es.name,
          photo: es.photo,
          institution: es.institution,
          position: es.position,
          bio: es.bio,
        },
      }));

    return {
      ...ev,
      is_online: Boolean(ev.is_online),
      fee: Number(ev.fee),
      quota: Number(ev.quota),
      category: catMap.get(ev.category_id) || null,
      registered_count: regCount,
      remaining_quota: Math.max(0, Number(ev.quota) - regCount),
      speakers: assigned,
      review_count: rev.count,
      average_rating: rev.avg,
    };
  });
}

export async function listEvents(req, res, next) {
  try {
    const isAdminIncludeAll =
      req.user?.role === 'admin' && req.query.include_all === 'true';

    const {
      search,
      category,
      category_id,
      date,
      type,
      price,
      timeframe,
      speaker,
      status,
    } = req.query;

    const { page, limit, offset } = parsePagination(req.query, 20, 1000);

    const where = [];
    const params = [];

    if (!isAdminIncludeAll) {
      where.push("e.status = 'published'");
    } else if (status && status !== 'all') {
      where.push('e.status = ?');
      params.push(status);
    }

    const catFilter = category_id || category;
    if (catFilter && catFilter !== 'all') {
      where.push('e.category_id = ?');
      params.push(Number(catFilter));
    }

    if (type && type !== 'all') {
      if (type === 'online') where.push('e.is_online = 1');
      else if (type === 'offline') where.push('e.is_online = 0');
    }

    if (price && price !== 'all') {
      if (price === 'free') where.push('e.fee = 0');
      else if (price === 'paid') where.push('e.fee > 0');
    }

    if (timeframe && timeframe !== 'all') {
      if (timeframe === 'upcoming') {
        where.push("e.event_date >= CURDATE() AND e.status != 'closed'");
      } else if (timeframe === 'past') {
        where.push("(e.event_date < CURDATE() OR e.status = 'closed')");
      }
    }

    if (date) {
      where.push('e.event_date = ?');
      params.push(date);
    }

    if (speaker && String(speaker).trim()) {
      const spVal = String(speaker).trim();
      if (/^\d+$/.test(spVal)) {
        where.push(
          'EXISTS (SELECT 1 FROM event_speakers es WHERE es.event_id = e.id AND es.speaker_id = ?)'
        );
        params.push(Number(spVal));
      } else {
        where.push(
          'EXISTS (SELECT 1 FROM event_speakers es INNER JOIN speakers s ON s.id = es.speaker_id WHERE es.event_id = e.id AND s.name LIKE ?)'
        );
        params.push(`%${spVal}%`);
      }
    }

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where.push(
        '(e.title LIKE ? OR e.theme LIKE ? OR EXISTS (SELECT 1 FROM event_speakers es INNER JOIN speakers s ON s.id = es.speaker_id WHERE es.event_id = e.id AND s.name LIKE ?))'
      );
      params.push(q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM events e ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT e.* FROM events e ${whereSql} ORDER BY e.event_date ASC, e.id ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const hydrated = await hydrateEvents(rows);
    return sendSuccess(res, hydrated, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM events WHERE id = ? LIMIT 1', [id]);
    const event = rows[0];
    if (!event) {
      throw new AppError('Kegiatan tidak ditemukan.', 404, 'EVENT_NOT_FOUND');
    }
    if (event.status === 'draft' && req.user?.role !== 'admin') {
      throw new AppError('Kegiatan tidak ditemukan.', 404, 'EVENT_NOT_FOUND');
    }

    const [hydrated] = await hydrateEvents([event]);

    const [schedRows] = await pool.query(
      `SELECT sc.*,
              sp.name AS sp_name, sp.photo AS sp_photo, sp.institution AS sp_institution, sp.position AS sp_position, sp.bio AS sp_bio,
              md.name AS md_name, md.photo AS md_photo, md.institution AS md_institution, md.position AS md_position, md.bio AS md_bio
       FROM schedules sc
       LEFT JOIN speakers sp ON sp.id = sc.speaker_id
       LEFT JOIN speakers md ON md.id = sc.moderator_id
       WHERE sc.event_id = ?
       ORDER BY sc.sort_order ASC, sc.id ASC`,
      [id]
    );

    const schedules = schedRows.map((sc) => ({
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
            bio: sc.sp_bio,
          }
        : null,
      moderator: sc.moderator_id
        ? {
            id: sc.moderator_id,
            name: sc.md_name,
            photo: sc.md_photo,
            institution: sc.md_institution,
            position: sc.md_position,
            bio: sc.md_bio,
          }
        : null,
    }));

    return sendSuccess(res, { ...hydrated, schedules });
  } catch (err) {
    return next(err);
  }
}

export async function getEventReviews(req, res, next) {
  try {
    const eventId = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT rv.id, rv.user_id, rv.event_id, rv.rating, rv.comment, rv.created_at,
              u.name AS user_name, u.institution AS user_institution
       FROM reviews rv
       INNER JOIN users u ON u.id = rv.user_id
       WHERE rv.event_id = ?
       ORDER BY rv.created_at DESC, rv.id DESC`,
      [eventId]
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
    }));

    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const {
      title,
      theme,
      description,
      category_id,
      event_date,
      start_time,
      end_time,
      location,
      is_online,
      meeting_url,
      fee = 0,
      quota = 100,
      status = 'published',
    } = req.body;

    const onlineFlag =
      is_online === true || is_online === 'true' || is_online === '1' || is_online === 1 ? 1 : 0;
    const poster = req.file ? `/uploads/posters/${req.file.filename}` : null;

    const [catCheck] = await pool.query('SELECT id FROM categories WHERE id = ? LIMIT 1', [
      Number(category_id),
    ]);
    if (!catCheck[0]) {
      throw new AppError('Kategori kegiatan tidak ditemukan.', 400, 'CATEGORY_NOT_FOUND');
    }

    const [result] = await pool.query(
      `INSERT INTO events
       (title, theme, description, category_id, event_date, start_time, end_time, location, is_online, meeting_url, fee, quota, poster, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        theme.trim(),
        description.trim(),
        Number(category_id),
        event_date,
        start_time,
        end_time,
        location.trim(),
        onlineFlag,
        onlineFlag ? String(meeting_url || '').trim() : '',
        Number(fee) || 0,
        Number(quota) || 100,
        poster,
        status,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM events WHERE id = ? LIMIT 1', [result.insertId]);
    const [hydrated] = await hydrateEvents(rows);
    return sendSuccess(res, hydrated, 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [existing] = await pool.query('SELECT * FROM events WHERE id = ? LIMIT 1', [id]);
    if (!existing[0]) {
      throw new AppError('Kegiatan tidak ditemukan.', 404, 'EVENT_NOT_FOUND');
    }

    const {
      title,
      theme,
      description,
      category_id,
      event_date,
      start_time,
      end_time,
      location,
      is_online,
      meeting_url,
      fee,
      quota,
      status,
    } = req.body;

    const onlineFlag =
      is_online === true || is_online === 'true' || is_online === '1' || is_online === 1 ? 1 : 0;
    const nextPoster = req.file ? `/uploads/posters/${req.file.filename}` : existing[0].poster;

    await pool.query(
      `UPDATE events
       SET title = ?, theme = ?, description = ?, category_id = ?, event_date = ?,
           start_time = ?, end_time = ?, location = ?, is_online = ?, meeting_url = ?,
           fee = ?, quota = ?, poster = ?, status = ?
       WHERE id = ?`,
      [
        title.trim(),
        theme.trim(),
        description.trim(),
        Number(category_id),
        event_date,
        start_time,
        end_time,
        location.trim(),
        onlineFlag,
        onlineFlag ? String(meeting_url || '').trim() : '',
        Number(fee) || 0,
        Number(quota) || 100,
        nextPoster,
        status || existing[0].status,
        id,
      ]
    );

    if (req.file && existing[0].poster) {
      removeStoredUpload(existing[0].poster);
    }

    const [rows] = await pool.query('SELECT * FROM events WHERE id = ? LIMIT 1', [id]);
    const [hydrated] = await hydrateEvents(rows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function deleteEvent(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    await conn.beginTransaction();

    const [existing] = await conn.query('SELECT id, poster FROM events WHERE id = ? LIMIT 1', [id]);
    if (!existing[0]) {
      throw new AppError('Kegiatan tidak ditemukan.', 404, 'EVENT_NOT_FOUND');
    }

    const [paperRows] = await conn.query(
      `SELECT p.file_path
       FROM papers p
       INNER JOIN registrations r ON r.id = p.registration_id
       WHERE r.event_id = ?`,
      [id]
    );
    const [regRows] = await conn.query(
      'SELECT payment_proof FROM registrations WHERE event_id = ?',
      [id]
    );

    await conn.query('DELETE FROM schedules WHERE event_id = ?', [id]);
    await conn.query('DELETE FROM event_speakers WHERE event_id = ?', [id]);
    await conn.query('DELETE FROM certificate_templates WHERE event_id = ?', [id]);
    await conn.query('DELETE FROM reviews WHERE event_id = ?', [id]);
    await conn.query(
      'DELETE c FROM certificates c INNER JOIN registrations r ON r.id = c.registration_id WHERE r.event_id = ?',
      [id]
    );
    await conn.query(
      'DELETE p FROM papers p INNER JOIN registrations r ON r.id = p.registration_id WHERE r.event_id = ?',
      [id]
    );
    await conn.query('DELETE FROM registrations WHERE event_id = ?', [id]);
    await conn.query('DELETE FROM events WHERE id = ?', [id]);

    await conn.commit();

    if (existing[0].poster) removeStoredUpload(existing[0].poster);
    for (const p of paperRows) removeStoredUpload(p.file_path);
    for (const r of regRows) removeStoredUpload(r.payment_proof);

    return sendSuccess(res, { deleted: true });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function getEventSpeakers(req, res, next) {
  try {
    const eventId = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT es.id, es.event_id, es.speaker_id, es.role,
              s.name, s.photo, s.institution, s.position, s.bio
       FROM event_speakers es
       INNER JOIN speakers s ON s.id = es.speaker_id
       WHERE es.event_id = ?
       ORDER BY es.id ASC`,
      [eventId]
    );

    const data = rows.map((r) => ({
      id: r.id,
      event_id: r.event_id,
      speaker_id: r.speaker_id,
      role: r.role,
      speaker: {
        id: r.speaker_id,
        name: r.name,
        photo: r.photo,
        institution: r.institution,
        position: r.position,
        bio: r.bio,
      },
    }));

    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function setEventSpeakers(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const eventId = Number(req.params.id);
    const items = Array.isArray(req.body.speakers) ? req.body.speakers : [];

    await conn.beginTransaction();

    const [evCheck] = await conn.query('SELECT id FROM events WHERE id = ? LIMIT 1', [eventId]);
    if (!evCheck[0]) {
      throw new AppError('Kegiatan tidak ditemukan.', 404, 'EVENT_NOT_FOUND');
    }

    await conn.query('DELETE FROM event_speakers WHERE event_id = ?', [eventId]);

    if (items.length > 0) {
      const seen = new Set();
      const values = [];
      for (const item of items) {
        const spId = Number(item.speaker_id);
        const role = item.role || 'narasumber';
        const key = `${spId}:${role}`;
        if (!seen.has(key)) {
          seen.add(key);
          values.push([eventId, spId, role]);
        }
      }
      if (values.length > 0) {
        await conn.query(
          'INSERT INTO event_speakers (event_id, speaker_id, role) VALUES ?',
          [values]
        );
      }
    }

    await conn.commit();
    return getEventSpeakers(req, res, next);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function assignSingleEventSpeaker(req, res, next) {
  try {
    const eventId = Number(req.params.id);
    const { speaker_id, role = 'narasumber' } = req.body;

    const [dup] = await pool.query(
      'SELECT id FROM event_speakers WHERE event_id = ? AND speaker_id = ? AND role = ? LIMIT 1',
      [eventId, Number(speaker_id), role]
    );
    if (dup.length > 0) {
      throw new AppError(
        'Narasumber sudah ditugaskan pada peran yang sama di kegiatan ini.',
        409,
        'SPEAKER_ALREADY_ASSIGNED'
      );
    }

    const [result] = await pool.query(
      'INSERT INTO event_speakers (event_id, speaker_id, role) VALUES (?, ?, ?)',
      [eventId, Number(speaker_id), role]
    );

    const [rows] = await pool.query(
      'SELECT id, event_id, speaker_id, role FROM event_speakers WHERE id = ?',
      [result.insertId]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return next(err);
  }
}

export async function removeEventSpeakerAssignment(req, res, next) {
  try {
    const assignmentId = Number(req.params.assignmentId);
    const [result] = await pool.query('DELETE FROM event_speakers WHERE id = ?', [assignmentId]);
    if (result.affectedRows === 0) {
      throw new AppError('Penugasan tidak ditemukan.', 404, 'ASSIGNMENT_NOT_FOUND');
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}
