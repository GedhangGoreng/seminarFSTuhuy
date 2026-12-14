import { pool } from '../config/db.js';
import { removeStoredUpload } from '../middleware/upload.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

async function hydrateRegistrations(rows) {
  if (!rows || rows.length === 0) return [];
  const regIds = rows.map((r) => r.id);
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const eventIds = [...new Set(rows.map((r) => r.event_id))];

  const [users] = await pool.query(
    'SELECT id, name, nim_nip, email, phone, institution, role, is_active, created_at FROM users WHERE id IN (?)',
    [userIds]
  );
  const userMap = new Map(users.map((u) => [u.id, u]));

  const [events] = await pool.query('SELECT * FROM events WHERE id IN (?)', [eventIds]);
  const [cats] = await pool.query('SELECT id, name_id, name_en FROM categories');
  const catMap = new Map(cats.map((c) => [c.id, c]));
  const eventMap = new Map(
    events.map((e) => [
      e.id,
      {
        ...e,
        is_online: Boolean(e.is_online),
        fee: Number(e.fee),
        quota: Number(e.quota),
        category: catMap.get(e.category_id) || null,
      },
    ])
  );

  const [papers] = await pool.query(
    'SELECT id, registration_id, title, abstract, keywords, file_path, file_name, status, is_locked, uploaded_at FROM papers WHERE registration_id IN (?)',
    [regIds]
  );
  const paperMap = new Map(papers.map((p) => [p.registration_id, { ...p, is_locked: Boolean(p.is_locked) }]));

  const [certs] = await pool.query(
    'SELECT id, registration_id, certificate_number, issued_at FROM certificates WHERE registration_id IN (?)',
    [regIds]
  );
  const certMap = new Map(certs.map((c) => [c.registration_id, c]));

  return rows.map((r) => ({
    ...r,
    user: userMap.get(r.user_id) || null,
    event: eventMap.get(r.event_id) || null,
    paper: paperMap.get(r.id) || null,
    certificate: certMap.get(r.id) || null,
  }));
}

export async function registerToEvent(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const userId = req.user.id;
    const eventId = Number(req.body.event_id);

    await conn.beginTransaction();

    // Lock event row to serialize concurrent quota checks
    const [evRows] = await conn.query('SELECT * FROM events WHERE id = ? FOR UPDATE', [eventId]);
    const event = evRows[0];
    if (!event) {
      throw new AppError('Kegiatan tidak ditemukan.', 404, 'EVENT_NOT_FOUND');
    }
    if (event.status !== 'published') {
      throw new AppError('Pendaftaran untuk kegiatan ini sedang ditutup.', 400, 'EVENT_CLOSED');
    }

    const [existing] = await conn.query(
      'SELECT id FROM registrations WHERE user_id = ? AND event_id = ? FOR UPDATE',
      [userId, eventId]
    );
    if (existing.length > 0) {
      throw new AppError('Anda sudah terdaftar pada kegiatan ini.', 409, 'ALREADY_REGISTERED');
    }

    const [[{ activeCount }]] = await conn.query(
      "SELECT COUNT(*) AS activeCount FROM registrations WHERE event_id = ? AND status != 'ditolak' FOR UPDATE",
      [eventId]
    );
    if (Number(activeCount) >= Number(event.quota)) {
      throw new AppError('Kuota peserta untuk kegiatan ini sudah penuh.', 409, 'QUOTA_FULL');
    }

    const isPaid = Number(event.fee) > 0;
    if (isPaid && !req.file) {
      throw new AppError(
        'Bukti pembayaran wajib diunggah untuk kegiatan berbayar.',
        400,
        'PAYMENT_PROOF_REQUIRED'
      );
    }

    const proofPath = isPaid && req.file ? `/uploads/payments/${req.file.filename}` : null;
    const paymentStatus = isPaid ? 'menunggu' : 'valid';

    const [insertRes] = await conn.query(
      `INSERT INTO registrations
       (user_id, event_id, status, payment_proof, payment_status, reject_reason, attendance)
       VALUES (?, ?, 'menunggu', ?, ?, NULL, 'belum')`,
      [userId, eventId, proofPath, paymentStatus]
    );

    await conn.query(
      `INSERT INTO notifications (user_id, title, message, is_read)
       VALUES (?, ?, ?, 0)`,
      [
        userId,
        'Pendaftaran Berhasil Dikirim',
        `Pendaftaran Anda untuk "${event.title}" telah diterima dan sedang menunggu verifikasi panitia.`,
      ]
    );

    const [createdRows] = await conn.query('SELECT * FROM registrations WHERE id = ?', [
      insertRes.insertId,
    ]);
    await conn.commit();

    const [hydrated] = await hydrateRegistrations(createdRows);
    return sendSuccess(res, hydrated, 201);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function getMyRegistrations(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM registrations WHERE user_id = ? ORDER BY registered_at DESC, id DESC',
      [req.user.id]
    );
    const hydrated = await hydrateRegistrations(rows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function reuploadPayment(req, res, next) {
  try {
    const regId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM registrations WHERE id = ? LIMIT 1', [regId]);
    const reg = rows[0];

    if (!reg) {
      throw new AppError('Data pendaftaran tidak ditemukan.', 404, 'REGISTRATION_NOT_FOUND');
    }
    if (reg.user_id !== req.user.id) {
      throw new AppError('Akses ditolak.', 403, 'FORBIDDEN');
    }
    if (reg.status !== 'ditolak' && reg.payment_status !== 'ditolak') {
      throw new AppError(
        'Unggah ulang bukti bayar hanya diizinkan jika pendaftaran/pembayaran ditolak.',
        400,
        'REUPLOAD_NOT_ALLOWED'
      );
    }
    if (!req.file) {
      throw new AppError('Berkas bukti pembayaran wajib diunggah.', 400, 'PAYMENT_PROOF_REQUIRED');
    }

    const newProof = `/uploads/payments/${req.file.filename}`;
    await pool.query(
      `UPDATE registrations
       SET payment_proof = ?, payment_status = 'menunggu', status = 'menunggu', reject_reason = NULL
       WHERE id = ?`,
      [newProof, regId]
    );

    if (reg.payment_proof) {
      removeStoredUpload(reg.payment_proof);
    }

    const [updatedRows] = await pool.query('SELECT * FROM registrations WHERE id = ?', [regId]);
    const [hydrated] = await hydrateRegistrations(updatedRows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function listRegistrations(req, res, next) {
  try {
    const { event_id, status, attendance, search } = req.query;
    const { page, limit, offset } = parsePagination(req.query, 20, 1000);

    const where = [];
    const params = [];

    if (event_id && event_id !== 'all') {
      where.push('r.event_id = ?');
      params.push(Number(event_id));
    }
    if (status && status !== 'all') {
      where.push('r.status = ?');
      params.push(status);
    }
    if (attendance && attendance !== 'all') {
      where.push('r.attendance = ?');
      params.push(attendance);
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where.push('(u.name LIKE ? OR u.nim_nip LIKE ? OR u.email LIKE ? OR e.title LIKE ?)');
      params.push(q, q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const baseJoin = `
      FROM registrations r
      INNER JOIN users u ON u.id = r.user_id
      INNER JOIN events e ON e.id = r.event_id
    `;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total ${baseJoin} ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT r.* ${baseJoin} ${whereSql} ORDER BY r.registered_at DESC, r.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const hydrated = await hydrateRegistrations(rows);
    return sendSuccess(res, hydrated, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function updateRegistrationStatus(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const regId = Number(req.params.id);
    const { status, reject_reason = '' } = req.body;

    if (status === 'ditolak' && !String(reject_reason).trim()) {
      throw new AppError('Alasan penolakan wajib diisi jika pendaftaran ditolak.', 400, 'VALIDATION_ERROR');
    }

    await conn.beginTransaction();

    const [regRows] = await conn.query('SELECT * FROM registrations WHERE id = ? FOR UPDATE', [
      regId,
    ]);
    const reg = regRows[0];
    if (!reg) {
      throw new AppError('Data pendaftaran tidak ditemukan.', 404, 'REGISTRATION_NOT_FOUND');
    }

    const [evRows] = await conn.query('SELECT id, title, fee FROM events WHERE id = ? LIMIT 1', [
      reg.event_id,
    ]);
    const event = evRows[0];
    const isPaid = event && Number(event.fee) > 0;

    let nextPaymentStatus = reg.payment_status;
    if (isPaid) {
      if (status === 'diterima') nextPaymentStatus = 'valid';
      else if (status === 'ditolak') nextPaymentStatus = 'ditolak';
      else nextPaymentStatus = 'menunggu';
    } else {
      nextPaymentStatus = 'valid';
    }

    const cleanReason = status === 'ditolak' ? String(reject_reason).trim() : null;

    await conn.query(
      `UPDATE registrations
       SET status = ?, payment_status = ?, reject_reason = ?
       WHERE id = ?`,
      [status, nextPaymentStatus, cleanReason, regId]
    );

    const titleMap = {
      diterima: 'Pendaftaran & Pembayaran Diterima',
      ditolak: 'Pendaftaran Ditolak',
      menunggu: 'Status Pendaftaran Diperbarui',
    };
    const msgMap = {
      diterima: `Selamat! Pendaftaran Anda pada "${event?.title || 'Kegiatan'}" telah diverifikasi. E-Ticket Anda kini siap dicetak.`,
      ditolak: `Pendaftaran Anda pada "${event?.title || 'Kegiatan'}" ditolak. Alasan: ${cleanReason || 'Silakan periksa kembali data/bukti bayar Anda.'}`,
      menunggu: `Status pendaftaran Anda pada "${event?.title || 'Kegiatan'}" dikembalikan ke Menunggu Verifikasi.`,
    };

    await conn.query(
      'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, 0)',
      [reg.user_id, titleMap[status], msgMap[status]]
    );

    const [updatedRows] = await conn.query('SELECT * FROM registrations WHERE id = ?', [regId]);
    await conn.commit();

    const [hydrated] = await hydrateRegistrations(updatedRows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function updateRegistrationPayment(req, res, next) {
  try {
    const regId = Number(req.params.id);
    const { payment_status } = req.body;

    const [regRows] = await pool.query('SELECT * FROM registrations WHERE id = ? LIMIT 1', [regId]);
    if (!regRows[0]) {
      throw new AppError('Data pendaftaran tidak ditemukan.', 404, 'REGISTRATION_NOT_FOUND');
    }

    await pool.query('UPDATE registrations SET payment_status = ? WHERE id = ?', [
      payment_status,
      regId,
    ]);

    const [updatedRows] = await pool.query('SELECT * FROM registrations WHERE id = ?', [regId]);
    const [hydrated] = await hydrateRegistrations(updatedRows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function updateRegistrationAttendance(req, res, next) {
  try {
    const regId = Number(req.params.id);
    const { attendance } = req.body;

    const [regRows] = await pool.query('SELECT * FROM registrations WHERE id = ? LIMIT 1', [regId]);
    const reg = regRows[0];
    if (!reg) {
      throw new AppError('Data pendaftaran tidak ditemukan.', 404, 'REGISTRATION_NOT_FOUND');
    }
    if (reg.status !== 'diterima') {
      throw new AppError(
        'Kehadiran hanya dapat diubah untuk pendaftaran yang sudah diterima.',
        400,
        'REGISTRATION_NOT_APPROVED'
      );
    }

    await pool.query('UPDATE registrations SET attendance = ? WHERE id = ?', [attendance, regId]);

    const [updatedRows] = await pool.query('SELECT * FROM registrations WHERE id = ?', [regId]);
    const [hydrated] = await hydrateRegistrations(updatedRows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}
