import { resolveAssetUrl } from './api';

const REG_STATUS_FROM_DB = {
  menunggu: 'pending',
  diterima: 'approved',
  ditolak: 'rejected',
};

const REG_STATUS_TO_DB = {
  pending: 'menunggu',
  approved: 'diterima',
  rejected: 'ditolak',
  menunggu: 'menunggu',
  diterima: 'diterima',
  ditolak: 'ditolak',
};

const PAY_STATUS_FROM_DB = {
  belum: 'unpaid',
  menunggu: 'pending',
  valid: 'verified',
  ditolak: 'rejected',
};

const ATTENDANCE_FROM_DB = {
  belum: 'pending',
  hadir: 'present',
  tidak_hadir: 'absent',
};

const ATTENDANCE_TO_DB = {
  pending: 'belum',
  present: 'hadir',
  absent: 'tidak_hadir',
  belum: 'belum',
  hadir: 'hadir',
  tidak_hadir: 'tidak_hadir',
};

const PAPER_STATUS_FROM_DB = {
  menunggu: 'submitted',
  diterima: 'accepted',
  revisi: 'revision',
  ditolak: 'rejected',
};

const PAPER_STATUS_TO_DB = {
  submitted: 'menunggu',
  accepted: 'diterima',
  revision: 'revisi',
  rejected: 'ditolak',
  menunggu: 'menunggu',
  diterima: 'diterima',
  revisi: 'revisi',
  ditolak: 'ditolak',
};

export function mapEventStatusToApi(status) {
  if (!status || status === 'all') return status;
  if (status === 'completed' || status === 'cancelled' || status === 'closed') return 'closed';
  if (status === 'draft') return 'draft';
  return 'published';
}

export function mapSpeakerFromApi(sp) {
  if (!sp) return null;
  return {
    ...sp,
    photo: resolveAssetUrl(sp.photo),
    events: Array.isArray(sp.events)
      ? sp.events.map((es) => ({
          ...es,
          event: es.event ? mapEventFromApi(es.event) : null,
        }))
      : [],
  };
}

export function mapEventFromApi(ev, options = {}) {
  if (!ev) return null;
  const { preserveRawStatus = false } = options;
  const today = new Date().toISOString().slice(0, 10);

  let uiStatus = ev.status;
  if (ev.status === 'closed') {
    uiStatus = 'completed';
  } else if (!preserveRawStatus && ev.status === 'published' && ev.event_date && ev.event_date < today) {
    uiStatus = 'completed';
  }

  return {
    ...ev,
    status: uiStatus,
    is_online: Boolean(ev.is_online),
    fee: Number(ev.fee) || 0,
    quota: Number(ev.quota) || 0,
    poster: resolveAssetUrl(ev.poster),
    speakers: Array.isArray(ev.speakers)
      ? ev.speakers.map((es) => ({
          ...es,
          speaker: es.speaker ? mapSpeakerFromApi(es.speaker) : null,
        }))
      : [],
    schedules: Array.isArray(ev.schedules)
      ? ev.schedules.map((sc) => ({
          ...sc,
          speaker: sc.speaker ? mapSpeakerFromApi(sc.speaker) : null,
          moderator: sc.moderator ? mapSpeakerFromApi(sc.moderator) : null,
        }))
      : undefined,
  };
}

export function mapRegStatusToApi(status) {
  return REG_STATUS_TO_DB[status] || status;
}

export function mapAttendanceToApi(attendance) {
  return ATTENDANCE_TO_DB[attendance] || attendance;
}

export function mapPaperStatusToApi(status) {
  return PAPER_STATUS_TO_DB[status] || status;
}

export function mapPaperFromApi(p) {
  if (!p) return null;
  return {
    ...p,
    status: PAPER_STATUS_FROM_DB[p.status] || p.status,
    is_locked: Boolean(p.is_locked),
    file_data: p.file_path ? `/api/papers/${p.id}/download` : '',
    event: p.event ? mapEventFromApi(p.event) : null,
    registration: p.registration ? mapRegistrationFromApi(p.registration) : null,
  };
}

export function mapRegistrationFromApi(reg) {
  if (!reg) return null;
  const isFree = reg.event ? Number(reg.event.fee) === 0 : false;
  return {
    ...reg,
    status: REG_STATUS_FROM_DB[reg.status] || reg.status,
    payment_status: isFree
      ? 'free'
      : PAY_STATUS_FROM_DB[reg.payment_status] || reg.payment_status,
    attendance: ATTENDANCE_FROM_DB[reg.attendance] || reg.attendance,
    payment_proof: resolveAssetUrl(reg.payment_proof),
    reject_reason: reg.reject_reason || '',
    event: reg.event ? mapEventFromApi(reg.event) : null,
    paper: reg.paper ? mapPaperFromApi(reg.paper) : null,
    certificate: reg.certificate || null,
  };
}

export function mapTemplateFromApi(tpl) {
  if (!tpl) return {};
  return {
    id: tpl.id,
    event_id: tpl.event_id ?? null,
    institution_header: tpl.institution_header || '',
    faculty_name: tpl.faculty_name || '',
    signatory_name: tpl.signer_name || tpl.signatory_name || '',
    signatory_title: tpl.signer_position || tpl.signatory_title || '',
    city: tpl.city || 'Malang',
    default_issue_date: tpl.issue_date ? String(tpl.issue_date).slice(0, 10) : '',
    event_title: tpl.event_name_text || tpl.event_title || '',
  };
}

export function mapCertificateFromApi(cert) {
  if (!cert) return null;
  return {
    ...cert,
    registration: cert.registration ? mapRegistrationFromApi(cert.registration) : null,
    event: cert.event ? mapEventFromApi(cert.event) : null,
    template: mapTemplateFromApi(cert.template),
  };
}
