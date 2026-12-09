import { delay, getTable } from './storage';

export async function getPublicStats() {
  await delay(60);
  const events = getTable('events').filter((e) => e.status === 'published' || e.status === 'completed');
  const users = getTable('users').filter((u) => u.role === 'peserta');
  const speakers = getTable('speakers');
  const certificates = getTable('certificates');

  return {
    totalEvents: events.length,
    totalParticipants: users.length,
    totalSpeakers: speakers.length,
    totalCertificates: certificates.length,
  };
}

export async function getDashboardStats(lang = 'id') {
  await delay(80);
  const events = getTable('events');
  const users = getTable('users');
  const speakers = getTable('speakers');
  const registrations = getTable('registrations');
  const categories = getTable('categories');
  const papers = getTable('papers');
  const certificates = getTable('certificates');

  const participants = users.filter((u) => u.role === 'peserta');
  const pendingRegs = registrations.filter((r) => r.status === 'pending');

  // Bar chart: participants per event (top 8 events)
  const participantsPerEvent = events.slice(0, 8).map((ev) => {
    const evRegs = registrations.filter((r) => r.event_id === ev.id);
    const approved = evRegs.filter((r) => r.status === 'approved').length;
    const pending = evRegs.filter((r) => r.status === 'pending').length;
    return {
      name: ev.title.length > 24 ? `${ev.title.slice(0, 22)}...` : ev.title,
      fullTitle: ev.title,
      approved,
      pending,
      total: evRegs.length,
    };
  });

  // Line chart: registrations per month (last 6 months based on registered_at)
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
  for (const reg of registrations) {
    const key = String(reg.registered_at || '').slice(0, 7);
    if (monthBuckets[key]) {
      monthBuckets[key].count += 1;
    }
  }
  const registrationsPerMonth = Object.values(monthBuckets);

  // Pie chart: category distribution of events
  const categoryDistribution = categories.map((cat) => {
    const count = events.filter((e) => e.category_id === cat.id).length;
    return {
      name: lang === 'en' ? cat.name_en : cat.name_id,
      value: count,
    };
  }).filter((c) => c.value > 0);

  return {
    kpi: {
      totalEvents: events.length,
      totalParticipants: participants.length,
      totalSpeakers: speakers.length,
      pendingRegistrations: pendingRegs.length,
      totalPapers: papers.length,
      totalCertificates: certificates.length,
    },
    participantsPerEvent,
    registrationsPerMonth,
    categoryDistribution,
  };
}

export async function getEventReportSummary() {
  await delay(80);
  const events = getTable('events');
  const categories = getTable('categories');
  const registrations = getTable('registrations');

  return events.map((ev) => {
    const category = categories.find((c) => c.id === ev.category_id);
    const evRegs = registrations.filter((r) => r.event_id === ev.id);
    const approved = evRegs.filter((r) => r.status === 'approved').length;
    const pending = evRegs.filter((r) => r.status === 'pending').length;
    const rejected = evRegs.filter((r) => r.status === 'rejected').length;
    const present = evRegs.filter((r) => r.attendance === 'present').length;
    const revenue = evRegs
      .filter((r) => r.status === 'approved' && r.payment_status === 'verified')
      .length * (Number(ev.fee) || 0);

    return {
      id: ev.id,
      title: ev.title,
      event_date: ev.event_date,
      category,
      quota: ev.quota,
      fee: ev.fee,
      total_registrants: evRegs.length,
      approved,
      pending,
      rejected,
      present,
      revenue,
    };
  });
}
