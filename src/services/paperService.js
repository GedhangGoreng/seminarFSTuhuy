import { api } from './api';
import { mapPaperFromApi, mapPaperStatusToApi } from './mappers';

export async function getPapers(filters = {}) {
  const params = { limit: filters.limit || 200 };
  if (filters.status && filters.status !== 'all') {
    params.status = mapPaperStatusToApi(filters.status);
  }
  if (filters.event_id && filters.event_id !== 'all') {
    params.event_id = filters.event_id;
  }
  if (filters.search) params.search = filters.search;

  const res = await api.get('/papers', { params });
  return (res.data.data || []).map(mapPaperFromApi);
}

export async function getPapersByUser(_userId) {
  const res = await api.get('/papers/me');
  return (res.data.data || []).map(mapPaperFromApi);
}

export async function submitPaper(data) {
  const fd = new FormData();
  fd.append('registration_id', String(data.registration_id));
  fd.append('title', String(data.title || '').trim());
  fd.append('abstract', String(data.abstract || '').trim());
  fd.append('keywords', String(data.keywords || '').trim());
  if (data.file instanceof File) {
    fd.append('file', data.file);
  }

  const res = await api.post('/papers', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapPaperFromApi(res.data.data);
}

export async function updatePaper(id, data) {
  const fd = new FormData();
  fd.append('title', String(data.title || '').trim());
  fd.append('abstract', String(data.abstract || '').trim());
  fd.append('keywords', String(data.keywords || '').trim());
  if (data.file instanceof File) {
    fd.append('file', data.file);
  }

  const res = await api.put(`/papers/${id}`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapPaperFromApi(res.data.data);
}

export async function deletePaper(id) {
  await api.delete(`/papers/${id}`);
  return true;
}

export async function updatePaperStatus(id, status) {
  const res = await api.patch(`/papers/${id}/status`, {
    status: mapPaperStatusToApi(status),
  });
  return mapPaperFromApi(res.data.data);
}

export async function downloadPaperFile(paperId, fileName = 'makalah.pdf') {
  const res = await api.get(`/papers/${paperId}/download`, {
    responseType: 'blob',
  });
  const blobUrl = URL.createObjectURL(res.data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
