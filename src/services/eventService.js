import { generateEventPoster } from '../assets/svgPlaceholders';
import { delay, getTable, nextId, setTable } from './storage';

export async function getCategories() {
  await delay(60);
  return getTable('categories');
}

export async function createCategory(data) {
  await delay();
  const categories = getTable('categories');
  const item = {
    id: nextId(categories),
    name_id: data.name_id.trim(),
    name_en: data.name_en.trim(),
  };
  categories.push(item);
  setTable('categories', categories);
  return item;
}

export async function updateCategory(id, data) {
  await delay();
  const categories = getTable('categories');
  const idx = categories.findIndex((c) => c.id === Number(id));
  if (idx === -1) throw new Error('CATEGORY_NOT_FOUND');
  categories[idx] = {
    ...categories[idx],
    name_id: data.name_id.trim(),
    name_en: data.name_en.trim(),
  };
  setTable('categories', categories);
  return categories[idx];
}

export async function deleteCategory(id) {
  await delay();
  const events = getTable('events');
  if (events.some((e) => e.category_id === Number(id))) {
    throw new Error('CATEGORY_IN_USE');
  }
  const categories = getTable('categories').filter((c) => c.id !== Number(id));
  setTable('categories', categories);
  return true;
}

function hydrateEvent(event, categories, registrations, eventSpeakers, speakers, reviews) {
  const category = categories.find((c) => c.id === event.category_id) || null;
  const eventRegs = registrations.filter((r) => r.event_id === event.id && r.status !== 'rejected');
  const assignedSpeakers = eventSpeakers
    .filter((es) => es.event_id === event.id)
    .map((es) => ({
      ...es,
      speaker: speakers.find((s) => s.id === es.speaker_id) || null,
    }))
    .filter((es) => es.speaker);
  const evReviews = reviews.filter((rv) => rv.event_id === event.id);
  const avgRating =
    evReviews.length > 0
      ? Number((evReviews.reduce((acc, r) => acc + r.rating, 0) / evReviews.length).toFixed(1))
      : 0;

  return {
    ...event,
    category,
    registered_count: eventRegs.length,
    remaining_quota: Math.max(0, Number(event.quota) - eventRegs.length),
    speakers: assignedSpeakers,
    review_count: evReviews.length,
    average_rating: avgRating,
  };
}

export async function getEvents(filters = {}) {
  await delay(80);
  const events = getTable('events');
  const categories = getTable('categories');
  const registrations = getTable('registrations');
  const eventSpeakers = getTable('event_speakers');
  const speakers = getTable('speakers');
  const reviews = getTable('reviews');

  let result = events.map((ev) =>
    hydrateEvent(ev, categories, registrations, eventSpeakers, speakers, reviews)
  );

  if (!filters.includeAllStatuses) {
    result = result.filter((e) => e.status === 'published' || e.status === 'completed');
  }

  if (filters.status && filters.status !== 'all') {
    result = result.filter((e) => e.status === filters.status);
  }

  if (filters.category_id && filters.category_id !== 'all') {
    result = result.filter((e) => e.category_id === Number(filters.category_id));
  }

  if (filters.type && filters.type !== 'all') {
    if (filters.type === 'online') result = result.filter((e) => Boolean(e.is_online));
    if (filters.type === 'offline') result = result.filter((e) => !e.is_online);
  }

  if (filters.price && filters.price !== 'all') {
    if (filters.price === 'free') result = result.filter((e) => Number(e.fee) === 0);
    if (filters.price === 'paid') result = result.filter((e) => Number(e.fee) > 0);
  }

  if (filters.timeframe && filters.timeframe !== 'all') {
    const today = new Date().toISOString().slice(0, 10);
    if (filters.timeframe === 'upcoming') {
      result = result.filter((e) => e.event_date >= today && e.status !== 'completed');
    } else if (filters.timeframe === 'past') {
      result = result.filter((e) => e.event_date < today || e.status === 'completed');
    }
  }

  if (filters.date) {
    result = result.filter((e) => e.event_date === filters.date);
  }

  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter((e) => {
      const titleMatch = e.title.toLowerCase().includes(q) || e.theme.toLowerCase().includes(q);
      const speakerMatch = e.speakers.some((es) =>
        es.speaker?.name.toLowerCase().includes(q)
      );
      return titleMatch || speakerMatch;
    });
  }

  result.sort((a, b) => a.event_date.localeCompare(b.event_date));
  return result;
}

export async function getEventById(id) {
  await delay(70);
  const events = getTable('events');
  const event = events.find((e) => e.id === Number(id));
  if (!event) return null;

  const categories = getTable('categories');
  const registrations = getTable('registrations');
  const eventSpeakers = getTable('event_speakers');
  const speakers = getTable('speakers');
  const reviews = getTable('reviews');
  const schedules = getTable('schedules')
    .filter((s) => s.event_id === event.id)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((s) => ({
      ...s,
      speaker: speakers.find((sp) => sp.id === s.speaker_id) || null,
      moderator: speakers.find((sp) => sp.id === s.moderator_id) || null,
    }));

  return {
    ...hydrateEvent(event, categories, registrations, eventSpeakers, speakers, reviews),
    schedules,
  };
}

export async function createEvent(data) {
  await delay();
  const events = getTable('events');
  const newEvent = {
    id: nextId(events),
    title: data.title.trim(),
    theme: data.theme.trim(),
    description: data.description.trim(),
    category_id: Number(data.category_id),
    event_date: data.event_date,
    start_time: data.start_time,
    end_time: data.end_time,
    location: data.location.trim(),
    is_online: Boolean(data.is_online),
    meeting_url: data.is_online ? (data.meeting_url || '').trim() : '',
    fee: Number(data.fee) || 0,
    quota: Number(data.quota) || 100,
    poster: data.poster || generateEventPoster(data.title, Number(data.category_id), data.theme),
    status: data.status || 'published',
    created_at: new Date().toISOString(),
  };
  events.push(newEvent);
  setTable('events', events);
  return newEvent;
}

export async function updateEvent(id, data) {
  await delay();
  const events = getTable('events');
  const idx = events.findIndex((e) => e.id === Number(id));
  if (idx === -1) throw new Error('EVENT_NOT_FOUND');

  events[idx] = {
    ...events[idx],
    title: data.title.trim(),
    theme: data.theme.trim(),
    description: data.description.trim(),
    category_id: Number(data.category_id),
    event_date: data.event_date,
    start_time: data.start_time,
    end_time: data.end_time,
    location: data.location.trim(),
    is_online: Boolean(data.is_online),
    meeting_url: data.is_online ? (data.meeting_url || '').trim() : '',
    fee: Number(data.fee) || 0,
    quota: Number(data.quota) || 100,
    poster: data.poster || events[idx].poster,
    status: data.status || events[idx].status,
  };
  setTable('events', events);
  return events[idx];
}

export async function deleteEvent(id) {
  await delay();
  const numId = Number(id);
  setTable('events', getTable('events').filter((e) => e.id !== numId));
  setTable('schedules', getTable('schedules').filter((s) => s.event_id !== numId));
  setTable('event_speakers', getTable('event_speakers').filter((es) => es.event_id !== numId));
  return true;
}

export async function getSchedulesByEvent(eventId) {
  await delay(60);
  const speakers = getTable('speakers');
  return getTable('schedules')
    .filter((s) => s.event_id === Number(eventId))
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((s) => ({
      ...s,
      speaker: speakers.find((sp) => sp.id === s.speaker_id) || null,
      moderator: speakers.find((sp) => sp.id === s.moderator_id) || null,
    }));
}

export async function saveSchedule(data) {
  await delay();
  const schedules = getTable('schedules');
  if (data.id) {
    const idx = schedules.findIndex((s) => s.id === Number(data.id));
    if (idx === -1) throw new Error('SCHEDULE_NOT_FOUND');
    schedules[idx] = {
      ...schedules[idx],
      event_id: Number(data.event_id),
      start_time: data.start_time,
      end_time: data.end_time,
      session_title: data.session_title.trim(),
      speaker_id: data.speaker_id ? Number(data.speaker_id) : null,
      moderator_id: data.moderator_id ? Number(data.moderator_id) : null,
      sort_order: Number(data.sort_order) || schedules[idx].sort_order,
    };
    setTable('schedules', schedules);
    return schedules[idx];
  }

  const eventSchedules = schedules.filter((s) => s.event_id === Number(data.event_id));
  const nextOrder =
    eventSchedules.length > 0
      ? Math.max(...eventSchedules.map((s) => Number(s.sort_order) || 0)) + 1
      : 1;

  const created = {
    id: nextId(schedules),
    event_id: Number(data.event_id),
    start_time: data.start_time,
    end_time: data.end_time,
    session_title: data.session_title.trim(),
    speaker_id: data.speaker_id ? Number(data.speaker_id) : null,
    moderator_id: data.moderator_id ? Number(data.moderator_id) : null,
    sort_order: Number(data.sort_order) || nextOrder,
  };
  schedules.push(created);
  setTable('schedules', schedules);
  return created;
}

export async function deleteSchedule(id) {
  await delay();
  const schedules = getTable('schedules').filter((s) => s.id !== Number(id));
  setTable('schedules', schedules);
  return true;
}

export async function reorderSchedules(eventId, orderedIds) {
  await delay(60);
  const schedules = getTable('schedules');
  orderedIds.forEach((schedId, index) => {
    const idx = schedules.findIndex((s) => s.id === Number(schedId) && s.event_id === Number(eventId));
    if (idx !== -1) {
      schedules[idx].sort_order = index + 1;
    }
  });
  setTable('schedules', schedules);
  return true;
}
