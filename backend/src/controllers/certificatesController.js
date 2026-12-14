import { pool } from '../config/db.js';
import { generateCertificateNumbers } from '../utils/certificateNumber.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

function mapTemplateRow(row) {
  if (!row) {
    return {
      institution_header: 'KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI',
      faculty_name: 'FAKULTAS SAINS DAN TEKNOLOGI',
      signer_name: 'Prof. Dr. H. Ahmad Zulkarnain, M.Si.',
      signer_position: 'Dekan Fakultas Sains dan Teknologi',
      city: 'Malang',
      issue_date: new Date().toISOString().slice(0, 10),
      event_name_text: null,
    };
  }
  return row;
}

async function hydrateCertificates(rows) {
  if (!rows || rows.length === 0) return [];
  const regIds = [...new Set(rows.map((c) => c.registration_id))];

  const [regs] = await pool.query('SELECT * FROM registrations WHERE id IN (?)', [regIds]);
  const regMap = new Map(regs.map((r) => [r.id, r]));

  const userIds = [...new Set(regs.map((r) => r.user_id))];
  const eventIds = [...new Set(regs.map((r) => r.event_id))];

  const [users] = await pool.query(
    'SELECT id, name, nim_nip, email, phone, institution, role, is_active FROM users WHERE id IN (?)',
    [userIds]
  );
  const userMap = new Map(users.map((u) => [u.id, u]));

  const [events] = await pool.query('SELECT * FROM events WHERE id IN (?)', [eventIds]);
  const eventMap = new Map(
    events.map((e) => [e.id, { ...e, is_online: Boolean(e.is_online), fee: Number(e.fee) }])
  );

  const [tplRows] = await pool.query('SELECT * FROM certificate_templates');
  const globalTpl = mapTemplateRow(tplRows.find((t) => t.event_id === null));
  const overrideMap = new Map(
    tplRows.filter((t) => t.event_id !== null).map((t) => [t.event_id, t])
  );

  return rows.map((cert) => {
    const reg = regMap.get(cert.registration_id) || null;
    const participant = reg ? userMap.get(reg.user_id) || null : null;
    const event = reg ? eventMap.get(reg.event_id) || null : null;
    const override = event ? overrideMap.get(event.id) : null;
    const mergedTpl = {
      ...globalTpl,
      ...(override || {}),
      event_title: override?.event_name_text || event?.title || '',
    };

    return {
      ...cert,
      registration: reg,
      participant,
      event,
      template: mergedTpl,
    };
  });
}

export async function getMyCertificates(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT c.*
       FROM certificates c
       INNER JOIN registrations r ON r.id = c.registration_id
       WHERE r.user_id = ? AND r.attendance = 'hadir'
       ORDER BY c.id DESC`,
      [req.user.id]
    );
    const hydrated = await hydrateCertificates(rows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function listCertificates(req, res, next) {
  try {
    const { event_id } = req.query;
    const { page, limit, offset } = parsePagination(req.query, 50, 1000);

    const where = [];
    const params = [];
    if (event_id && event_id !== 'all') {
      where.push('r.event_id = ?');
      params.push(Number(event_id));
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const baseJoin =
      'FROM certificates c INNER JOIN registrations r ON r.id = c.registration_id';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total ${baseJoin} ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT c.* ${baseJoin} ${whereSql} ORDER BY c.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const hydrated = await hydrateCertificates(rows);
    return sendSuccess(res, hydrated, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function issueCertificates(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { registration_ids, event_id, issue_date } = req.body;
    const hasRegIds = Array.isArray(registration_ids) && registration_ids.length > 0;

    if (!hasRegIds && event_id === undefined) {
      throw new AppError(
        'Harap sertakan registration_ids atau event_id.',
        400,
        'VALIDATION_ERROR'
      );
    }

    await conn.beginTransaction();

    let targetRegs = [];
    if (hasRegIds) {
      const ids = registration_ids.map((v) => Number(v)).filter((v) => v > 0);
      const [rows] = await conn.query(
        `SELECT r.*, e.title AS event_title,
                c.id AS existing_cert_id
         FROM registrations r
         INNER JOIN events e ON e.id = r.event_id
         LEFT JOIN certificates c ON c.registration_id = r.id
         WHERE r.id IN (?)
         FOR UPDATE`,
        [ids]
      );
      if (rows.length === 0) {
        throw new AppError('Data pendaftaran tidak ditemukan.', 404, 'REGISTRATION_NOT_FOUND');
      }
      if (ids.length === 1) {
        const single = rows[0];
        if (single.attendance !== 'hadir') {
          throw new AppError(
            'Sertifikat hanya dapat diterbitkan untuk peserta yang hadir.',
            400,
            'PARTICIPANT_NOT_PRESENT'
          );
        }
        if (single.existing_cert_id) {
          throw new AppError(
            'Sertifikat untuk pendaftaran ini sudah diterbitkan.',
            409,
            'CERTIFICATE_ALREADY_ISSUED'
          );
        }
      }
      targetRegs = rows.filter((r) => r.attendance === 'hadir' && !r.existing_cert_id);
    } else {
      const where = ["r.attendance = 'hadir'", 'c.id IS NULL'];
      const params = [];
      if (event_id !== 'all') {
        where.push('r.event_id = ?');
        params.push(Number(event_id));
      }
      const [rows] = await conn.query(
        `SELECT r.*, e.title AS event_title
         FROM registrations r
         INNER JOIN events e ON e.id = r.event_id
         LEFT JOIN certificates c ON c.registration_id = r.id
         WHERE ${where.join(' AND ')}
         ORDER BY r.id ASC
         FOR UPDATE`,
        params
      );
      targetRegs = rows;
    }

    if (targetRegs.length === 0) {
      await conn.commit();
      return sendSuccess(res, []);
    }

    const parsedDate =
      issue_date && /^\d{4}-\d{2}-\d{2}$/.test(issue_date) ? issue_date : null;
    const year = parsedDate
      ? Number(parsedDate.slice(0, 4))
      : new Date().getFullYear();
    const issuedAt = parsedDate ? `${parsedDate} 09:00:00` : new Date();

    const certNumbers = await generateCertificateNumbers(conn, year, targetRegs.length);

    const insertedIds = [];
    for (let i = 0; i < targetRegs.length; i++) {
      const reg = targetRegs[i];
      const certNum = certNumbers[i];

      const [ins] = await conn.query(
        'INSERT INTO certificates (registration_id, certificate_number, issued_at) VALUES (?, ?, ?)',
        [reg.id, certNum, issuedAt]
      );
      insertedIds.push(ins.insertId);

      await conn.query(
        'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, 0)',
        [
          reg.user_id,
          'Sertifikat Tersedia',
          `Sertifikat nomor ${certNum} untuk kegiatan "${reg.event_title}" telah diterbitkan dan siap diunduh.`,
        ]
      );
    }

    const [createdRows] = await conn.query('SELECT * FROM certificates WHERE id IN (?)', [
      insertedIds,
    ]);
    await conn.commit();

    const hydrated = await hydrateCertificates(createdRows);
    return sendSuccess(res, hydrated, 201);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function getCertificateTemplate(req, res, next) {
  try {
    const rawId = req.params.eventId;
    const isNumeric = rawId && /^\d+$/.test(String(rawId));

    const [globalRows] = await pool.query(
      'SELECT * FROM certificate_templates WHERE event_id IS NULL LIMIT 1'
    );
    const globalTpl = mapTemplateRow(globalRows[0]);

    if (!isNumeric) {
      return sendSuccess(res, globalTpl);
    }

    const [evRows] = await pool.query(
      'SELECT * FROM certificate_templates WHERE event_id = ? LIMIT 1',
      [Number(rawId)]
    );
    if (!evRows[0]) {
      return sendSuccess(res, { ...globalTpl, event_id: Number(rawId) });
    }
    return sendSuccess(res, { ...globalTpl, ...evRows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function saveCertificateTemplate(req, res, next) {
  try {
    const rawId = req.params.eventId;
    const eventId = rawId && /^\d+$/.test(String(rawId)) ? Number(rawId) : null;

    const {
      event_name_text = null,
      institution_header = 'KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI',
      faculty_name = 'FAKULTAS SAINS DAN TEKNOLOGI',
      signer_name,
      signer_position,
      city = 'Malang',
      issue_date = null,
    } = req.body;

    if (eventId === null) {
      const [existing] = await pool.query(
        'SELECT id FROM certificate_templates WHERE event_id IS NULL LIMIT 1'
      );
      if (existing[0]) {
        await pool.query(
          `UPDATE certificate_templates
           SET event_name_text = ?, institution_header = ?, faculty_name = ?,
               signer_name = ?, signer_position = ?, city = ?, issue_date = ?
           WHERE id = ?`,
          [
            event_name_text,
            institution_header.trim(),
            faculty_name.trim(),
            signer_name.trim(),
            signer_position.trim(),
            city.trim(),
            issue_date || null,
            existing[0].id,
          ]
        );
      } else {
        await pool.query(
          `INSERT INTO certificate_templates
           (event_id, event_name_text, institution_header, faculty_name, signer_name, signer_position, city, issue_date)
           VALUES (NULL, ?, ?, ?, ?, ?, ?, ?)`,
          [
            event_name_text,
            institution_header.trim(),
            faculty_name.trim(),
            signer_name.trim(),
            signer_position.trim(),
            city.trim(),
            issue_date || null,
          ]
        );
      }
      const [rows] = await pool.query(
        'SELECT * FROM certificate_templates WHERE event_id IS NULL LIMIT 1'
      );
      return sendSuccess(res, rows[0]);
    }

    const [existingEv] = await pool.query(
      'SELECT id FROM certificate_templates WHERE event_id = ? LIMIT 1',
      [eventId]
    );
    if (existingEv[0]) {
      await pool.query(
        `UPDATE certificate_templates
         SET event_name_text = ?, institution_header = ?, faculty_name = ?,
             signer_name = ?, signer_position = ?, city = ?, issue_date = ?
         WHERE id = ?`,
        [
          event_name_text,
          institution_header.trim(),
          faculty_name.trim(),
          signer_name.trim(),
          signer_position.trim(),
          city.trim(),
          issue_date || null,
          existingEv[0].id,
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO certificate_templates
         (event_id, event_name_text, institution_header, faculty_name, signer_name, signer_position, city, issue_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          eventId,
          event_name_text,
          institution_header.trim(),
          faculty_name.trim(),
          signer_name.trim(),
          signer_position.trim(),
          city.trim(),
          issue_date || null,
        ]
      );
    }

    const [rows] = await pool.query(
      'SELECT * FROM certificate_templates WHERE event_id = ? LIMIT 1',
      [eventId]
    );
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}
