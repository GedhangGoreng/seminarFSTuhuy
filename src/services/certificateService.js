import { api } from './api';
import { mapCertificateFromApi, mapTemplateFromApi } from './mappers';

export async function getCertificateTemplate(eventId = 'default') {
  const res = await api.get(`/certificates/template/${eventId}`);
  return mapTemplateFromApi(res.data.data);
}

export async function saveCertificateTemplate(config, eventId = 'default') {
  const payload = {
    institution_header: config.institution_header,
    faculty_name: config.faculty_name,
    signer_name: config.signatory_name || config.signer_name,
    signer_position: config.signatory_title || config.signer_position,
    city: config.city,
    issue_date: config.default_issue_date || config.issue_date || null,
    event_name_text: config.event_title || config.event_name_text || null,
  };
  const res = await api.put(`/certificates/template/${eventId}`, payload);
  return mapTemplateFromApi(res.data.data);
}

export async function getCertificates(filters = {}) {
  const params = { limit: filters.limit || 500 };
  if (filters.event_id && filters.event_id !== 'all') {
    params.event_id = filters.event_id;
  }
  const res = await api.get('/certificates', { params });
  return (res.data.data || []).map(mapCertificateFromApi);
}

export async function getCertificatesByUser(_userId) {
  const res = await api.get('/certificates/me');
  return (res.data.data || []).map(mapCertificateFromApi);
}

export async function issueCertificate(registrationId, customDate) {
  const res = await api.post('/certificates/issue', {
    registration_ids: [Number(registrationId)],
    issue_date: customDate || undefined,
  });
  const list = (res.data.data || []).map(mapCertificateFromApi);
  return list[0] || null;
}

export async function bulkIssueCertificates(eventId, customDate) {
  const res = await api.post('/certificates/issue', {
    event_id: eventId === 'all' ? 'all' : Number(eventId),
    issue_date: customDate || undefined,
  });
  return (res.data.data || []).map(mapCertificateFromApi);
}
