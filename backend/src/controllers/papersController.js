import fs from 'fs';
import path from 'path';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { removeStoredUpload } from '../middleware/upload.js';
import { buildMeta, parsePagination } from '../utils/paginate.js';
import { AppError, sendSuccess } from '../utils/response.js';

async function hydratePapers(rows) {
  if (!rows || rows.length === 0) return [];
  const regIds = [...new Set(rows.map((p) => p.registration_id))];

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

  return rows.map((p) => {
    const reg = regMap.get(p.registration_id) || null;
    const author = reg ? userMap.get(reg.user_id) || null : null;
    const event = reg ? eventMap.get(reg.event_id) || null : null;
    return {
      ...p,
      is_locked: Boolean(p.is_locked),
      registration: reg,
      author,
      event,
    };
  });
}

export async function submitPaper(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('Berkas makalah PDF wajib diunggah.', 400, 'FILE_REQUIRED');
    }

    const registrationId = Number(req.body.registration_id);
    const { title, abstract, keywords } = req.body;

    const [regRows] = await pool.query(
      `SELECT r.*, e.category_id, c.name_id AS cat_name_id, c.name_en AS cat_name_en
       FROM registrations r
       INNER JOIN events e ON e.id = r.event_id
       INNER JOIN categories c ON c.id = e.category_id
       WHERE r.id = ? LIMIT 1`,
      [registrationId]
    );
    const reg = regRows[0];

    if (!reg) {
      throw new AppError('Data pendaftaran tidak ditemukan.', 404, 'REGISTRATION_NOT_FOUND');
    }
    if (reg.user_id !== req.user.id) {
      throw new AppError('Anda tidak berhak mengunggah makalah untuk pendaftaran ini.', 403, 'FORBIDDEN');
    }
    if (reg.status !== 'diterima') {
      throw new AppError(
        'Makalah hanya dapat diunggah jika pendaftaran Anda sudah diterima.',
        403,
        'REGISTRATION_NOT_APPROVED'
      );
    }

    const isConference =
      reg.category_id === 5 ||
      /konferensi|conference/i.test(`${reg.cat_name_id} ${reg.cat_name_en}`);
    if (!isConference) {
      throw new AppError(
        'Unggah makalah hanya tersedia untuk kegiatan kategori Konferensi.',
        400,
        'CONFERENCE_ONLY'
      );
    }

    const [existing] = await pool.query(
      'SELECT id FROM papers WHERE registration_id = ? LIMIT 1',
      [registrationId]
    );
    if (existing.length > 0) {
      throw new AppError(
        'Makalah untuk pendaftaran ini sudah pernah diunggah.',
        409,
        'PAPER_ALREADY_EXISTS'
      );
    }

    const filePath = `papers/${req.file.filename}`;
    const fileName = req.file.originalname || req.file.filename;

    const [result] = await pool.query(
      `INSERT INTO papers (registration_id, title, abstract, keywords, file_path, file_name, status, is_locked)
       VALUES (?, ?, ?, ?, ?, ?, 'menunggu', 0)`,
      [registrationId, title.trim(), abstract.trim(), keywords.trim(), filePath, fileName]
    );

    const [rows] = await pool.query('SELECT * FROM papers WHERE id = ?', [result.insertId]);
    const [hydrated] = await hydratePapers(rows);
    return sendSuccess(res, hydrated, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getMyPapers(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*
       FROM papers p
       INNER JOIN registrations r ON r.id = p.registration_id
       WHERE r.user_id = ?
       ORDER BY p.uploaded_at DESC, p.id DESC`,
      [req.user.id]
    );
    const hydrated = await hydratePapers(rows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function updatePaper(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT p.*, r.user_id
       FROM papers p
       INNER JOIN registrations r ON r.id = p.registration_id
       WHERE p.id = ? LIMIT 1`,
      [id]
    );
    const paper = rows[0];
    if (!paper) {
      throw new AppError('Makalah tidak ditemukan.', 404, 'PAPER_NOT_FOUND');
    }
    if (paper.user_id !== req.user.id) {
      throw new AppError('Akses ditolak.', 403, 'FORBIDDEN');
    }
    if (paper.is_locked || paper.status === 'diterima') {
      throw new AppError(
        'Makalah sudah diterima dan dikunci oleh panitia sehingga tidak dapat diubah.',
        403,
        'PAPER_LOCKED'
      );
    }

    const { title, abstract, keywords } = req.body;
    const nextFilePath = req.file ? `papers/${req.file.filename}` : paper.file_path;
    const nextFileName = req.file ? req.file.originalname || req.file.filename : paper.file_name;

    await pool.query(
      `UPDATE papers
       SET title = ?, abstract = ?, keywords = ?, file_path = ?, file_name = ?, status = 'menunggu', uploaded_at = NOW()
       WHERE id = ?`,
      [title.trim(), abstract.trim(), keywords.trim(), nextFilePath, nextFileName, id]
    );

    if (req.file && paper.file_path) {
      removeStoredUpload(paper.file_path);
    }

    const [updatedRows] = await pool.query('SELECT * FROM papers WHERE id = ?', [id]);
    const [hydrated] = await hydratePapers(updatedRows);
    return sendSuccess(res, hydrated);
  } catch (err) {
    return next(err);
  }
}

export async function deletePaper(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT p.*, r.user_id
       FROM papers p
       INNER JOIN registrations r ON r.id = p.registration_id
       WHERE p.id = ? LIMIT 1`,
      [id]
    );
    const paper = rows[0];
    if (!paper) {
      throw new AppError('Makalah tidak ditemukan.', 404, 'PAPER_NOT_FOUND');
    }
    if (paper.user_id !== req.user.id) {
      throw new AppError('Akses ditolak.', 403, 'FORBIDDEN');
    }
    if (paper.is_locked || paper.status === 'diterima') {
      throw new AppError(
        'Makalah sudah diterima dan dikunci oleh panitia sehingga tidak dapat dihapus.',
        403,
        'PAPER_LOCKED'
      );
    }

    await pool.query('DELETE FROM papers WHERE id = ?', [id]);
    if (paper.file_path) {
      removeStoredUpload(paper.file_path);
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}

export async function listPapers(req, res, next) {
  try {
    const { status, event_id, search } = req.query;
    const { page, limit, offset } = parsePagination(req.query, 20, 1000);

    const where = [];
    const params = [];

    if (status && status !== 'all') {
      where.push('p.status = ?');
      params.push(status);
    }
    if (event_id && event_id !== 'all') {
      where.push('r.event_id = ?');
      params.push(Number(event_id));
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where.push('(p.title LIKE ? OR p.keywords LIKE ? OR u.name LIKE ?)');
      params.push(q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const baseJoin = `
      FROM papers p
      INNER JOIN registrations r ON r.id = p.registration_id
      INNER JOIN users u ON u.id = r.user_id
    `;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total ${baseJoin} ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT p.* ${baseJoin} ${whereSql} ORDER BY p.uploaded_at DESC, p.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const hydrated = await hydratePapers(rows);
    return sendSuccess(res, hydrated, 200, buildMeta(page, limit, total));
  } catch (err) {
    return next(err);
  }
}

export async function updatePaperStatus(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const isLocked = status === 'diterima' ? 1 : 0;

    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT p.*, r.user_id
       FROM papers p
       INNER JOIN registrations r ON r.id = p.registration_id
       WHERE p.id = ? FOR UPDATE`,
      [id]
    );
    const paper = rows[0];
    if (!paper) {
      throw new AppError('Makalah tidak ditemukan.', 404, 'PAPER_NOT_FOUND');
    }

    await conn.query('UPDATE papers SET status = ?, is_locked = ? WHERE id = ?', [
      status,
      isLocked,
      id,
    ]);

    const labels = {
      diterima: 'Diterima',
      revisi: 'Perlu Revisi',
      ditolak: 'Ditolak',
      menunggu: 'Menunggu Review',
    };

    await conn.query(
      'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, 0)',
      [
        paper.user_id,
        `Status Makalah: ${labels[status] || status}`,
        `Makalah "${paper.title}" telah ditinjau panitia dengan status: ${labels[status] || status}.`,
      ]
    );

    const [updated] = await conn.query('SELECT * FROM papers WHERE id = ?', [id]);
    await conn.commit();

    const [hydrated] = await hydratePapers(updated);
    return sendSuccess(res, hydrated);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

export async function downloadPaper(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT p.*, r.user_id
       FROM papers p
       INNER JOIN registrations r ON r.id = p.registration_id
       WHERE p.id = ? LIMIT 1`,
      [id]
    );
    const paper = rows[0];
    if (!paper) {
      throw new AppError('Makalah tidak ditemukan.', 404, 'PAPER_NOT_FOUND');
    }
    if (req.user.role !== 'admin' && paper.user_id !== req.user.id) {
      throw new AppError('Akses ditolak.', 403, 'FORBIDDEN');
    }

    const relPath = String(paper.file_path || '').replace(/^\/?uploads\//, '');
    const absPath = path.resolve(env.uploadsDir, relPath);
    if (!absPath.startsWith(path.resolve(env.uploadsDir)) || !fs.existsSync(absPath)) {
      throw new AppError('Berkas makalah tidak ditemukan di server.', 404, 'FILE_NOT_FOUND');
    }

    return res.download(absPath, paper.file_name || path.basename(absPath));
  } catch (err) {
    return next(err);
  }
}
