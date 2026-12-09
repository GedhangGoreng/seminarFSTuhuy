import { delay, getTable, nextId, setTable } from './storage';

function hydrateRegistration(reg, users, events, categories, papers, certificates) {
  const user = users.find((u) => u.id === reg.user_id) || null;
  const event = events.find((e) => e.id === reg.event_id) || null;
  const category = event ? categories.find((c) => c.id === event.category_id) || null : null;
  const paper = papers.find((p) => p.registration_id === reg.id) || null;
  const certificate = certificates.find((c) => c.registration_id === reg.id) || null;

  return {
    ...reg,
    user: user ? (({ password, ...rest }) => rest)(user) : null,
    event: event ? { ...event, category } : null,
    paper,
    certificate,
  };
}

export async function getRegistrations(filters = {}) {
  await delay(80);
  const registrations = getTable('registrations');
  const users = getTable('users');
  const events = getTable('events');
  const categories = getTable('categories');
  const papers = getTable('papers');
  const certificates = getTable('certificates');

  let result = registrations.map((r) =>
    hydrateRegistration(r, users, events, categories, papers, certificates)
  );

  if (filters.event_id && filters.event_id !== 'all') {
    result = result.filter((r) => r.event_id === Number(filters.event_id));
  }
  if (filters.status && filters.status !== 'all') {
    result = result.filter((r) => r.status === filters.status);
  }
  if (filters.attendance && filters.attendance !== 'all') {
    result = result.filter((r) => r.attendance === filters.attendance);
  }
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (r) =>
        r.user?.name.toLowerCase().includes(q) ||
        r.user?.nim_nip.toLowerCase().includes(q) ||
        r.user?.email.toLowerCase().includes(q) ||
        r.event?.title.toLowerCase().includes(q)
    );
  }

  result.sort((a, b) => b.registered_at.localeCompare(a.registered_at));
  return result;
}

export async function getRegistrationsByUser(userId) {
  await delay(70);
  const all = await getRegistrations();
  return all.filter((r) => r.user_id === Number(userId));
}

export async function getRegistrationById(id) {
  await delay(60);
  const all = await getRegistrations();
  return all.find((r) => r.id === Number(id)) || null;
}

export async function registerToEvent({ user_id, event_id, payment_proof = '' }) {
  await delay();
  const registrations = getTable('registrations');
  const events = getTable('events');
  const event = events.find((e) => e.id === Number(event_id));
  if (!event) throw new Error('EVENT_NOT_FOUND');

  const existing = registrations.find(
    (r) => r.user_id === Number(user_id) && r.event_id === Number(event_id)
  );
  if (existing) {
    throw new Error('ALREADY_REGISTERED');
  }

  const activeCount = registrations.filter(
    (r) => r.event_id === Number(event_id) && r.status !== 'rejected'
  ).length;
  if (activeCount >= Number(event.quota)) {
    throw new Error('QUOTA_FULL');
  }

  const isPaid = Number(event.fee) > 0;
  if (isPaid && !payment_proof) {
    throw new Error('PAYMENT_PROOF_REQUIRED');
  }

  const created = {
    id: nextId(registrations),
    user_id: Number(user_id),
    event_id: Number(event_id),
    status: 'pending',
    payment_proof: isPaid ? payment_proof : '',
    payment_status: isPaid ? 'pending' : 'free',
    reject_reason: '',
    attendance: 'pending',
    registered_at: new Date().toISOString(),
  };

  registrations.push(created);
  setTable('registrations', registrations);

  // Add notification for participant
  const notifications = getTable('notifications');
  notifications.unshift({
    id: nextId(notifications),
    user_id: Number(user_id),
    title: 'Pendaftaran Berhasil Dikirim',
    message: `Pendaftaran Anda untuk "${event.title}" telah diterima dan sedang menunggu verifikasi panitia.`,
    is_read: false,
    created_at: new Date().toISOString(),
  });
  setTable('notifications', notifications);

  return created;
}

export async function reuploadPaymentProof(registrationId, paymentProof) {
  await delay();
  const registrations = getTable('registrations');
  const idx = registrations.findIndex((r) => r.id === Number(registrationId));
  if (idx === -1) throw new Error('REGISTRATION_NOT_FOUND');

  registrations[idx] = {
    ...registrations[idx],
    payment_proof: paymentProof,
    payment_status: 'pending',
    status: 'pending',
    reject_reason: '',
  };
  setTable('registrations', registrations);
  return registrations[idx];
}

export async function verifyRegistration(registrationId, { status, reject_reason = '' }) {
  await delay();
  const registrations = getTable('registrations');
  const events = getTable('events');
  const idx = registrations.findIndex((r) => r.id === Number(registrationId));
  if (idx === -1) throw new Error('REGISTRATION_NOT_FOUND');

  const reg = registrations[idx];
  const event = events.find((e) => e.id === reg.event_id);
  const isPaid = event && Number(event.fee) > 0;

  let nextPaymentStatus = reg.payment_status;
  if (isPaid) {
    if (status === 'approved') nextPaymentStatus = 'verified';
    else if (status === 'rejected') nextPaymentStatus = 'rejected';
    else nextPaymentStatus = 'pending';
  } else {
    nextPaymentStatus = 'free';
  }

  registrations[idx] = {
    ...reg,
    status,
    payment_status: nextPaymentStatus,
    reject_reason: status === 'rejected' ? reject_reason.trim() : '',
  };
  setTable('registrations', registrations);

  // Send notification to participant
  const notifications = getTable('notifications');
  const titleMap = {
    approved: 'Pendaftaran & Pembayaran Diterima',
    rejected: 'Pendaftaran Ditolak',
    pending: 'Status Pendaftaran Diperbarui',
  };
  const msgMap = {
    approved: `Selamat! Pendaftaran Anda pada "${event?.title || 'Kegiatan'}" telah diverifikasi. E-Ticket Anda kini siap dicetak.`,
    rejected: `Pendaftaran Anda pada "${event?.title || 'Kegiatan'}" ditolak. Alasan: ${reject_reason || 'Silakan periksa kembali data/bukti bayar Anda.'}`,
    pending: `Status pendaftaran Anda pada "${event?.title || 'Kegiatan'}" dikembalikan ke Menunggu Verifikasi.`,
  };

  notifications.unshift({
    id: nextId(notifications),
    user_id: reg.user_id,
    title: titleMap[status] || titleMap.pending,
    message: msgMap[status] || msgMap.pending,
    is_read: false,
    created_at: new Date().toISOString(),
  });
  setTable('notifications', notifications);

  return registrations[idx];
}

export async function markAttendance(registrationId, attendance) {
  await delay(60);
  const registrations = getTable('registrations');
  const idx = registrations.findIndex((r) => r.id === Number(registrationId));
  if (idx === -1) throw new Error('REGISTRATION_NOT_FOUND');

  registrations[idx] = {
    ...registrations[idx],
    attendance,
  };
  setTable('registrations', registrations);
  return registrations[idx];
}
