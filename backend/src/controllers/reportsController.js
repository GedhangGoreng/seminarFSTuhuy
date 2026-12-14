import { pool } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export async function getParticipantsReport(req, res, next) {
  try {
    const eventId = req.query.event_id;
    const hasEventFilter = eventId && eventId !== 'all';

    const evWhere = hasEventFilter ? 'WHERE e.id = ?' : '';
    const evParams = hasEventFilter ? [Number(eventId)] : [];

    const [summaryRows] = await pool.query(
      `SELECT e.id, e.title, e.event_date, e.quota, e.fee,
              c.id AS cat_id, c.name_id AS cat_name_id, c.name_en AS cat_name_en,
              COUNT(r.id) AS total_registrants,
              SUM(CASE WHEN r.status = 'diterima' THEN 1 ELSE 0 END) AS approved,
              SUM(CASE WHEN r.status = 'menunggu' THEN 1 ELSE 0 END) AS pending,
              SUM(CASE WHEN r.status = 'ditolak' THEN 1 ELSE 0 END) AS rejected,
              SUM(CASE WHEN r.attendance = 'hadir' THEN 1 ELSE 0 END) AS present,
              SUM(CASE WHEN r.status = 'diterima' AND r.payment_status = 'valid' THEN e.fee ELSE 0 END) AS revenue
       FROM events e
       LEFT JOIN categories c ON c.id = e.category_id
       LEFT JOIN registrations r ON r.event_id = e.id
       ${evWhere}
       GROUP BY e.id, e.title, e.event_date, e.quota, e.fee, c.id, c.name_id, c.name_en
       ORDER BY e.event_date ASC, e.id ASC`,
      evParams
    );

    const summary = summaryRows.map((row) => ({
      id: row.id,
      title: row.title,
      event_date: row.event_date,
      category: row.cat_id
        ? { id: row.cat_id, name_id: row.cat_name_id, name_en: row.cat_name_en }
        : null,
      quota: Number(row.quota),
      fee: Number(row.fee),
      total_registrants: Number(row.total_registrants) || 0,
      approved: Number(row.approved) || 0,
      pending: Number(row.pending) || 0,
      rejected: Number(row.rejected) || 0,
      present: Number(row.present) || 0,
      revenue: Number(row.revenue) || 0,
    }));

    const regWhere = hasEventFilter ? 'WHERE r.event_id = ?' : '';
    const [participantRows] = await pool.query(
      `SELECT r.*,
              u.name AS user_name, u.nim_nip AS user_nim_nip, u.email AS user_email,
              u.phone AS user_phone, u.institution AS user_institution,
              e.title AS event_title, e.event_date AS event_date, e.fee AS event_fee,
              c.certificate_number
       FROM registrations r
       INNER JOIN users u ON u.id = r.user_id
       INNER JOIN events e ON e.id = r.event_id
       LEFT JOIN certificates c ON c.registration_id = r.id
       ${regWhere}
       ORDER BY r.registered_at DESC, r.id DESC`,
      evParams
    );

    const participants = participantRows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      event_id: r.event_id,
      status: r.status,
      payment_status: r.payment_status,
      attendance: r.attendance,
      registered_at: r.registered_at,
      user: {
        id: r.user_id,
        name: r.user_name,
        nim_nip: r.user_nim_nip,
        email: r.user_email,
        phone: r.user_phone,
        institution: r.user_institution,
      },
      event: {
        id: r.event_id,
        title: r.event_title,
        event_date: r.event_date,
        fee: Number(r.event_fee),
      },
      certificate: r.certificate_number
        ? { certificate_number: r.certificate_number }
        : null,
    }));

    return sendSuccess(res, { summary, participants });
  } catch (err) {
    return next(err);
  }
}
