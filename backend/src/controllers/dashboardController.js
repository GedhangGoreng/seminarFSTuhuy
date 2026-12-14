import { pool } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export async function getPublicStats(_req, res, next) {
  try {
    const [[{ totalEvents }]] = await pool.query(
      "SELECT COUNT(*) AS totalEvents FROM events WHERE status IN ('published', 'closed')"
    );
    const [[{ totalParticipants }]] = await pool.query(
      "SELECT COUNT(*) AS totalParticipants FROM users WHERE role = 'peserta'"
    );
    const [[{ totalSpeakers }]] = await pool.query(
      'SELECT COUNT(*) AS totalSpeakers FROM speakers'
    );
    const [[{ totalCertificates }]] = await pool.query(
      'SELECT COUNT(*) AS totalCertificates FROM certificates'
    );

    return sendSuccess(res, {
      totalEvents: Number(totalEvents),
      totalParticipants: Number(totalParticipants),
      totalSpeakers: Number(totalSpeakers),
      totalCertificates: Number(totalCertificates),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDashboardStats(req, res, next) {
  try {
    const lang = req.query.lang === 'en' ? 'en' : 'id';

    const [[{ totalEvents }]] = await pool.query('SELECT COUNT(*) AS totalEvents FROM events');
    const [[{ totalParticipants }]] = await pool.query(
      "SELECT COUNT(*) AS totalParticipants FROM users WHERE role = 'peserta'"
    );
    const [[{ totalSpeakers }]] = await pool.query(
      'SELECT COUNT(*) AS totalSpeakers FROM speakers'
    );
    const [[{ pendingRegistrations }]] = await pool.query(
      "SELECT COUNT(*) AS pendingRegistrations FROM registrations WHERE status = 'menunggu'"
    );
    const [[{ totalPapers }]] = await pool.query('SELECT COUNT(*) AS totalPapers FROM papers');
    const [[{ totalCertificates }]] = await pool.query(
      'SELECT COUNT(*) AS totalCertificates FROM certificates'
    );

    const [perEventRows] = await pool.query(
      `SELECT e.id, e.title,
              SUM(CASE WHEN r.status = 'diterima' THEN 1 ELSE 0 END) AS approved,
              SUM(CASE WHEN r.status = 'menunggu' THEN 1 ELSE 0 END) AS pending,
              COUNT(r.id) AS total
       FROM events e
       LEFT JOIN registrations r ON r.event_id = e.id
       GROUP BY e.id, e.title
       ORDER BY e.id ASC
       LIMIT 8`
    );

    const participantsPerEvent = perEventRows.map((row) => ({
      name: row.title.length > 24 ? `${row.title.slice(0, 22)}...` : row.title,
      fullTitle: row.title,
      approved: Number(row.approved) || 0,
      pending: Number(row.pending) || 0,
      total: Number(row.total) || 0,
    }));

    // Last 6 months trend
    const monthBuckets = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
        month: 'short',
        year: '2-digit',
      }).format(d);
      monthBuckets[key] = { month: label, count: 0 };
    }

    const [monthRows] = await pool.query(
      `SELECT DATE_FORMAT(registered_at, '%Y-%m') AS ym, COUNT(*) AS cnt
       FROM registrations
       GROUP BY ym`
    );
    for (const row of monthRows) {
      if (monthBuckets[row.ym]) {
        monthBuckets[row.ym].count = Number(row.cnt);
      }
    }
    const registrationsPerMonth = Object.values(monthBuckets);

    const [catRows] = await pool.query(
      `SELECT c.id, c.name_id, c.name_en, COUNT(e.id) AS cnt
       FROM categories c
       LEFT JOIN events e ON e.category_id = c.id
       GROUP BY c.id, c.name_id, c.name_en
       HAVING cnt > 0
       ORDER BY c.id ASC`
    );

    const categoryDistribution = catRows.map((c) => ({
      name: lang === 'en' ? c.name_en : c.name_id,
      value: Number(c.cnt),
    }));

    return sendSuccess(res, {
      kpi: {
        totalEvents: Number(totalEvents),
        totalParticipants: Number(totalParticipants),
        totalSpeakers: Number(totalSpeakers),
        pendingRegistrations: Number(pendingRegistrations),
        totalPapers: Number(totalPapers),
        totalCertificates: Number(totalCertificates),
      },
      participantsPerEvent,
      registrationsPerMonth,
      categoryDistribution,
    });
  } catch (err) {
    return next(err);
  }
}
