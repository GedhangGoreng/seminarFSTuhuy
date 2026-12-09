import { delay, getTable, nextId, setTable } from './storage';

function formatCertNumber(seq, year = new Date().getFullYear()) {
  return `SERT/${year}/${String(seq).padStart(3, '0')}`;
}

function getNextSequenceNumber(certificates) {
  let maxSeq = 0;
  for (const cert of certificates) {
    const parts = String(cert.certificate_number || '').split('/');
    const num = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  }
  return maxSeq + 1;
}

function hydrateCertificate(cert, registrations, users, events, template) {
  const reg = registrations.find((r) => r.id === cert.registration_id) || null;
  const user = reg ? users.find((u) => u.id === reg.user_id) || null : null;
  const event = reg ? events.find((e) => e.id === reg.event_id) || null : null;
  const eventOverride = event && template?.event_overrides?.[event.id] ? template.event_overrides[event.id] : {};

  return {
    ...cert,
    registration: reg,
    participant: user ? (({ password, ...rest }) => rest)(user) : null,
    event,
    template: {
      ...template,
      ...eventOverride,
      event_title: eventOverride.event_title || event?.title || '',
    },
  };
}

export async function getCertificateTemplate() {
  await delay(50);
  return getTable('certificate_templates');
}

export async function saveCertificateTemplate(config) {
  await delay();
  const current = getTable('certificate_templates');
  const updated = { ...current, ...config };
  setTable('certificate_templates', updated);
  return updated;
}

export async function getCertificates(filters = {}) {
  await delay(70);
  const certificates = getTable('certificates');
  const registrations = getTable('registrations');
  const users = getTable('users');
  const events = getTable('events');
  const template = getTable('certificate_templates');

  let result = certificates.map((c) =>
    hydrateCertificate(c, registrations, users, events, template)
  );

  if (filters.event_id && filters.event_id !== 'all') {
    result = result.filter((c) => c.event?.id === Number(filters.event_id));
  }

  result.sort((a, b) => b.id - a.id);
  return result;
}

export async function getCertificatesByUser(userId) {
  await delay(60);
  const all = await getCertificates();
  return all.filter(
    (c) =>
      c.registration?.user_id === Number(userId) &&
      c.registration?.attendance === 'present'
  );
}

export async function issueCertificate(registrationId, customDate) {
  await delay();
  const certificates = getTable('certificates');
  const registrations = getTable('registrations');
  const events = getTable('events');

  const reg = registrations.find((r) => r.id === Number(registrationId));
  if (!reg) throw new Error('REGISTRATION_NOT_FOUND');
  if (reg.attendance !== 'present') throw new Error('PARTICIPANT_NOT_PRESENT');
  if (certificates.some((c) => c.registration_id === reg.id)) {
    throw new Error('CERTIFICATE_ALREADY_ISSUED');
  }

  const seq = getNextSequenceNumber(certificates);
  const certNumber = formatCertNumber(seq);
  const issuedAt = customDate ? `${customDate}T09:00:00Z` : new Date().toISOString();

  const item = {
    id: nextId(certificates),
    registration_id: reg.id,
    certificate_number: certNumber,
    issued_at: issuedAt,
  };
  certificates.push(item);
  setTable('certificates', certificates);

  const event = events.find((e) => e.id === reg.event_id);
  const notifications = getTable('notifications');
  notifications.unshift({
    id: nextId(notifications),
    user_id: reg.user_id,
    title: 'Sertifikat Tersedia',
    message: `Sertifikat nomor ${certNumber} untuk kegiatan "${event?.title || ''}" telah diterbitkan dan siap diunduh.`,
    is_read: false,
    created_at: new Date().toISOString(),
  });
  setTable('notifications', notifications);

  return item;
}

export async function bulkIssueCertificates(eventId, customDate) {
  await delay();
  const registrations = getTable('registrations');
  const certificates = getTable('certificates');
  const events = getTable('events');
  const notifications = getTable('notifications');

  const eligible = registrations.filter(
    (r) =>
      (eventId === 'all' || r.event_id === Number(eventId)) &&
      r.attendance === 'present' &&
      !certificates.some((c) => c.registration_id === r.id)
  );

  let seq = getNextSequenceNumber(certificates);
  const issued = [];
  const issuedAt = customDate ? `${customDate}T09:00:00Z` : new Date().toISOString();

  for (const reg of eligible) {
    const certNumber = formatCertNumber(seq++);
    const cert = {
      id: nextId(certificates) + issued.length,
      registration_id: reg.id,
      certificate_number: certNumber,
      issued_at: issuedAt,
    };
    certificates.push(cert);
    issued.push(cert);

    const event = events.find((e) => e.id === reg.event_id);
    notifications.unshift({
      id: nextId(notifications) + issued.length,
      user_id: reg.user_id,
      title: 'Sertifikat Tersedia',
      message: `Sertifikat nomor ${certNumber} untuk kegiatan "${event?.title || ''}" telah diterbitkan.`,
      is_read: false,
      created_at: new Date().toISOString(),
    });
  }

  setTable('certificates', certificates);
  setTable('notifications', notifications);
  return issued;
}
