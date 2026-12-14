/**
 * Generates sequential certificate numbers per year: SERT/{year}/{001}
 * Uses SELECT ... FOR UPDATE inside an active transaction to prevent duplicates.
 */
export async function generateCertificateNumbers(conn, year = new Date().getFullYear(), count = 1) {
  const prefix = `SERT/${year}/`;
  const [rows] = await conn.query(
    'SELECT certificate_number FROM certificates WHERE certificate_number LIKE ? FOR UPDATE',
    [`${prefix}%`]
  );

  let maxSeq = 0;
  for (const row of rows) {
    const parts = String(row.certificate_number || '').split('/');
    const seq = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(seq) && seq > maxSeq) {
      maxSeq = seq;
    }
  }

  const numbers = [];
  for (let i = 1; i <= count; i++) {
    numbers.push(`${prefix}${String(maxSeq + i).padStart(3, '0')}`);
  }
  return numbers;
}
