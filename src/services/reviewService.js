import { delay, getTable, nextId, setTable } from './storage';

function hydrateReview(rv, users, events) {
  const user = users.find((u) => u.id === rv.user_id) || null;
  const event = events.find((e) => e.id === rv.event_id) || null;
  return {
    ...rv,
    user: user ? (({ password, ...rest }) => rest)(user) : null,
    event,
  };
}

export async function getReviews(filters = {}) {
  await delay(70);
  const reviews = getTable('reviews');
  const users = getTable('users');
  const events = getTable('events');

  let result = reviews.map((rv) => hydrateReview(rv, users, events));

  if (filters.event_id && filters.event_id !== 'all') {
    result = result.filter((r) => r.event_id === Number(filters.event_id));
  }
  if (filters.rating && filters.rating !== 'all') {
    result = result.filter((r) => r.rating === Number(filters.rating));
  }
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (r) =>
        r.comment.toLowerCase().includes(q) ||
        r.user?.name.toLowerCase().includes(q) ||
        r.event?.title.toLowerCase().includes(q)
    );
  }

  result.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return result;
}

export async function getReviewsByEvent(eventId) {
  return getReviews({ event_id: eventId });
}

export async function createOrUpdateReview({ user_id, event_id, rating, comment }) {
  await delay();
  const reviews = getTable('reviews');
  const idx = reviews.findIndex(
    (r) => r.user_id === Number(user_id) && r.event_id === Number(event_id)
  );

  if (idx !== -1) {
    reviews[idx] = {
      ...reviews[idx],
      rating: Number(rating),
      comment: comment.trim(),
      created_at: new Date().toISOString(),
    };
    setTable('reviews', reviews);
    return reviews[idx];
  }

  const created = {
    id: nextId(reviews),
    user_id: Number(user_id),
    event_id: Number(event_id),
    rating: Number(rating),
    comment: comment.trim(),
    created_at: new Date().toISOString(),
  };
  reviews.push(created);
  setTable('reviews', reviews);
  return created;
}

export async function deleteReview(id) {
  await delay();
  setTable('reviews', getTable('reviews').filter((r) => r.id !== Number(id)));
  return true;
}
