import { api } from './api';
import { mapSpeakerFromApi } from './mappers';

export async function getSpeakers(search = '') {
  const params = { limit: 200 };
  if (String(search || '').trim()) {
    params.search = search.trim();
  }
  const res = await api.get('/speakers', { params });
  return (res.data.data || []).map(mapSpeakerFromApi);
}

export async function getSpeakerById(id) {
  try {
    const res = await api.get(`/speakers/${id}`);
    return mapSpeakerFromApi(res.data.data);
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

function buildSpeakerFormData(data) {
  const fd = new FormData();
  fd.append('name', String(data.name || '').trim());
  fd.append('institution', String(data.institution || '').trim());
  fd.append('position', String(data.position || '').trim());
  fd.append('bio', String(data.bio || '').trim());

  const fileObj =
    data.photoFile instanceof File
      ? data.photoFile
      : data.photo instanceof File
      ? data.photo
      : null;
  if (fileObj) {
    fd.append('photo', fileObj);
  }
  return fd;
}

export async function createSpeaker(data) {
  const fd = buildSpeakerFormData(data);
  const res = await api.post('/speakers', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapSpeakerFromApi(res.data.data);
}

export async function updateSpeaker(id, data) {
  const fd = buildSpeakerFormData(data);
  const res = await api.put(`/speakers/${id}`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapSpeakerFromApi(res.data.data);
}

export async function deleteSpeaker(id) {
  await api.delete(`/speakers/${id}`);
  return true;
}

export async function getEventSpeakers(eventId) {
  const res = await api.get(`/events/${eventId}/speakers`);
  return (res.data.data || []).map((es) => ({
    ...es,
    speaker: es.speaker ? mapSpeakerFromApi(es.speaker) : null,
  }));
}

export async function assignSpeakerToEvent({ event_id, speaker_id, role }) {
  const res = await api.post(`/events/${event_id}/speakers`, {
    speaker_id: Number(speaker_id),
    role: role || 'narasumber',
  });
  return res.data.data;
}

export async function removeSpeakerFromEvent(assignmentId) {
  await api.delete(`/events/speakers/${assignmentId}`);
  return true;
}
