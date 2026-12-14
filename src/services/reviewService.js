import { api } from './api';
import { mapEventFromApi } from './mappers';

function mapReview(rv) {
  return {
    ...rv,
    event: rv.event ? mapEventFromApi(rv.event) : null,
  };
}

export async function getReviews(filters = {}) {
  const params = { limit: filters.limit || 200 };
  if (filters.event_id && filters.event_id !== 'all') params.event_id = filters.event_id;
  if (filters.rating && filters.rating !== 'all') params.rating = filters.rating;
  if (filters.search) params.search = filters.search;

  const res = await api.get('/reviews', { params });
  return (res.data.data || []).map(mapReview);
}

export async function getMyReviews() {
  const res = await api.get('/reviews/me');
  return res.data.data || [];
}

export async function getReviewsByEvent(eventId) {
  const res = await api.get(`/events/${eventId}/reviews`);
  return res.data.data || [];
}

export async function createOrUpdateReview({ event_id, rating, comment }) {
  const res = await api.post('/reviews', {
    event_id: Number(event_id),
    rating: Number(rating),
    comment,
  });
  return res.data.data;
}

export async function deleteReview(id) {
  await api.delete(`/reviews/${id}`);
  return true;
}
