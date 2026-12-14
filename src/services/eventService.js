import { api } from './api';
import { mapEventFromApi, mapEventStatusToApi, mapSpeakerFromApi } from './mappers';

export async function getCategories() {
  const res = await api.get('/categories');
  return res.data.data;
}

export async function createCategory(data) {
  const res = await api.post('/categories', {
    name_id: data.name_id,
    name_en: data.name_en,
  });
  return res.data.data;
}

export async function updateCategory(id, data) {
  const res = await api.put(`/categories/${id}`, {
    name_id: data.name_id,
    name_en: data.name_en,
  });
  return res.data.data;
}

export async function deleteCategory(id) {
  await api.delete(`/categories/${id}`);
  return true;
}

export async function getEvents(filters = {}) {
  const params = {};
  if (filters.includeAllStatuses) params.include_all = 'true';
  if (filters.status && filters.status !== 'all') {
    params.status = mapEventStatusToApi(filters.status);
  }
  if (filters.category_id && filters.category_id !== 'all') {
    params.category_id = filters.category_id;
  }
  if (filters.type && filters.type !== 'all') params.type = filters.type;
  if (filters.price && filters.price !== 'all') params.price = filters.price;
  if (filters.timeframe && filters.timeframe !== 'all') params.timeframe = filters.timeframe;
  if (filters.date) params.date = filters.date;
  if (filters.speaker) params.speaker = filters.speaker;
  if (filters.search) params.search = filters.search;

  if (filters.paginate) {
    params.page = filters.page || 1;
    params.limit = filters.limit || 6;
  } else {
    params.page = filters.page || 1;
    params.limit = filters.limit || 200;
  }

  const res = await api.get('/events', { params });
  const items = (res.data.data || []).map((ev) =>
    mapEventFromApi(ev, { preserveRawStatus: Boolean(filters.includeAllStatuses) })
  );

  if (filters.paginate) {
    return {
      items,
      meta: res.data.meta || {
        page: params.page,
        limit: params.limit,
        total: items.length,
        totalPages: 1,
      },
    };
  }
  return items;
}

export async function getEventById(id) {
  try {
    const res = await api.get(`/events/${id}`);
    return mapEventFromApi(res.data.data);
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

function buildEventFormData(data) {
  const fd = new FormData();
  fd.append('title', String(data.title || '').trim());
  fd.append('theme', String(data.theme || '').trim());
  fd.append('description', String(data.description || '').trim());
  fd.append('category_id', String(data.category_id));
  fd.append('event_date', data.event_date);
  fd.append('start_time', data.start_time);
  fd.append('end_time', data.end_time);
  fd.append('location', String(data.location || '').trim());
  fd.append('is_online', Boolean(data.is_online) ? 'true' : 'false');
  fd.append('meeting_url', data.is_online ? String(data.meeting_url || '').trim() : '');
  fd.append('fee', String(Number(data.fee) || 0));
  fd.append('quota', String(Number(data.quota) || 100));
  fd.append('status', mapEventStatusToApi(data.status || 'published'));

  const fileObj = data.posterFile instanceof File ? data.posterFile : data.poster instanceof File ? data.poster : null;
  if (fileObj) {
    fd.append('poster', fileObj);
  }
  return fd;
}

export async function createEvent(data) {
  const fd = buildEventFormData(data);
  const res = await api.post('/events', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapEventFromApi(res.data.data, { preserveRawStatus: true });
}

export async function updateEvent(id, data) {
  const fd = buildEventFormData(data);
  const res = await api.put(`/events/${id}`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapEventFromApi(res.data.data, { preserveRawStatus: true });
}

export async function deleteEvent(id) {
  await api.delete(`/events/${id}`);
  return true;
}

export async function getSchedulesByEvent(eventId) {
  const res = await api.get('/schedules', { params: { event_id: eventId } });
  return (res.data.data || []).map((sc) => ({
    ...sc,
    speaker: sc.speaker ? mapSpeakerFromApi(sc.speaker) : null,
    moderator: sc.moderator ? mapSpeakerFromApi(sc.moderator) : null,
  }));
}

export async function saveSchedule(data) {
  const payload = {
    event_id: Number(data.event_id),
    start_time: data.start_time,
    end_time: data.end_time,
    session_title: data.session_title,
    speaker_id: data.speaker_id ? Number(data.speaker_id) : null,
    moderator_id: data.moderator_id ? Number(data.moderator_id) : null,
    sort_order: data.sort_order ? Number(data.sort_order) : undefined,
  };
  if (data.id) {
    const res = await api.put(`/schedules/${data.id}`, payload);
    return res.data.data;
  }
  const res = await api.post('/schedules', payload);
  return res.data.data;
}

export async function deleteSchedule(id) {
  await api.delete(`/schedules/${id}`);
  return true;
}

export async function reorderSchedules(eventId, orderedIds) {
  await api.put('/schedules/reorder', {
    event_id: Number(eventId),
    ordered_ids: orderedIds.map(Number),
  });
  return true;
}
