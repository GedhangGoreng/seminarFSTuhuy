import { delay, getTable, nextId, setTable } from './storage';

export async function getNotificationsByUser(userId) {
  await delay(50);
  return getTable('notifications')
    .filter((n) => n.user_id === Number(userId))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createNotification({ user_id, title, message }) {
  await delay(50);
  const notifications = getTable('notifications');
  const item = {
    id: nextId(notifications),
    user_id: Number(user_id),
    title,
    message,
    is_read: false,
    created_at: new Date().toISOString(),
  };
  notifications.unshift(item);
  setTable('notifications', notifications);
  return item;
}

export async function markAsRead(notificationId) {
  await delay(40);
  const notifications = getTable('notifications');
  const idx = notifications.findIndex((n) => n.id === Number(notificationId));
  if (idx !== -1) {
    notifications[idx].is_read = true;
    setTable('notifications', notifications);
  }
  return true;
}

export async function markAllAsRead(userId) {
  await delay(40);
  const notifications = getTable('notifications').map((n) =>
    n.user_id === Number(userId) ? { ...n, is_read: true } : n
  );
  setTable('notifications', notifications);
  return true;
}
