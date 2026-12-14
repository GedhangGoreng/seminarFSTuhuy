import { api } from './api';
import { mapRegistrationFromApi } from './mappers';

export async function getPublicStats() {
  const res = await api.get('/dashboard/public-stats');
  return res.data.data;
}

export async function getDashboardStats(lang = 'id') {
  const res = await api.get('/dashboard/stats', { params: { lang } });
  return res.data.data;
}

export async function getEventReportSummary(eventId = 'all') {
  const params = eventId && eventId !== 'all' ? { event_id: eventId } : {};
  const res = await api.get('/reports/participants', { params });
  return res.data.data?.summary || [];
}

export async function getReportParticipants(eventId = 'all') {
  const params = eventId && eventId !== 'all' ? { event_id: eventId } : {};
  const res = await api.get('/reports/participants', { params });
  return (res.data.data?.participants || []).map(mapRegistrationFromApi);
}
