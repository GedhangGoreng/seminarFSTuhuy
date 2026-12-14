import { api } from './api';

export async function getNotificationsByUser(_userId) {
  const res = await api.get('/notifications/me');
  return res.data.data || [];
}

export async function markAsRead(notificationId) {
  await api.put(`/notifications/${notificationId}/read`);
  return true;
}

export async function markAllAsRead(_userId) {
  await api.put('/notifications/read-all');
  return true;
}
