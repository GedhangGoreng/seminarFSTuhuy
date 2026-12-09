import { delay, getSession, getTable, nextId, saveSession, setTable } from './storage';

export async function login(email, password) {
  await delay();
  const users = getTable('users');
  const user = users.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
  );

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }
  if (!user.is_active) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  saveSession(user);
  const { password: _, ...safeUser } = user;
  return safeUser;
}

export async function register(payload) {
  await delay();
  const users = getTable('users');
  const emailLower = String(payload.email).trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === emailLower)) {
    throw new Error('EMAIL_EXISTS');
  }

  const newUser = {
    id: nextId(users),
    name: payload.name.trim(),
    nim_nip: payload.nim_nip.trim(),
    email: emailLower,
    phone: payload.phone.trim(),
    institution: payload.institution.trim(),
    password: payload.password,
    role: 'peserta',
    is_active: true,
    created_at: new Date().toISOString(),
  };

  users.push(newUser);
  setTable('users', users);
  saveSession(newUser);

  // Welcome notification
  const notifications = getTable('notifications');
  notifications.unshift({
    id: nextId(notifications),
    user_id: newUser.id,
    title: 'Selamat Datang di SIMPOSIUM FST',
    message: 'Akun peserta Anda berhasil dibuat. Silakan jelajahi daftar seminar, workshop, dan konferensi kami.',
    is_read: false,
    created_at: new Date().toISOString(),
  });
  setTable('notifications', notifications);

  const { password: _, ...safeUser } = newUser;
  return safeUser;
}

export async function logout() {
  await delay(50);
  saveSession(null);
}

export async function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const users = getTable('users');
  const fresh = users.find((u) => u.id === session.id);
  if (!fresh || !fresh.is_active) {
    saveSession(null);
    return null;
  }
  const { password: _, ...safeUser } = fresh;
  saveSession(safeUser);
  return safeUser;
}

export async function updateProfile(userId, payload) {
  await delay();
  const users = getTable('users');
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('USER_NOT_FOUND');

  users[idx] = {
    ...users[idx],
    name: payload.name.trim(),
    nim_nip: payload.nim_nip.trim(),
    phone: payload.phone.trim(),
    institution: payload.institution.trim(),
  };
  setTable('users', users);
  saveSession(users[idx]);
  const { password: _, ...safeUser } = users[idx];
  return safeUser;
}

export async function changePassword(userId, currentPassword, newPassword) {
  await delay();
  const users = getTable('users');
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('USER_NOT_FOUND');
  if (users[idx].password !== currentPassword) {
    throw new Error('WRONG_CURRENT_PASSWORD');
  }
  users[idx].password = newPassword;
  setTable('users', users);
  return true;
}
