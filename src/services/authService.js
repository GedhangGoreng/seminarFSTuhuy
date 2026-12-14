import {
  api,
  clearAuthSession,
  getAuthToken,
  setAuthSession,
} from './api';

export async function login(email, password) {
  const res = await api.post('/auth/login', {
    email: String(email).trim(),
    password,
  });
  const { token, user } = res.data.data;
  setAuthSession(token, user);
  return user;
}

export async function register(payload) {
  const res = await api.post('/auth/register', {
    name: payload.name,
    nim_nip: payload.nim_nip,
    email: payload.email,
    phone: payload.phone,
    institution: payload.institution,
    password: payload.password,
  });
  const { token, user } = res.data.data;
  setAuthSession(token, user);
  return user;
}

export async function logout() {
  clearAuthSession();
}

export async function getCurrentUser() {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await api.get('/auth/me');
    const user = res.data.data;
    setAuthSession(token, user);
    return user;
  } catch {
    clearAuthSession();
    return null;
  }
}

export async function updateProfile(_userId, payload) {
  const res = await api.put('/auth/profile', {
    name: payload.name,
    nim_nip: payload.nim_nip,
    phone: payload.phone,
    institution: payload.institution,
  });
  const user = res.data.data;
  setAuthSession(getAuthToken(), user);
  return user;
}

export async function changePassword(_userId, currentPassword, newPassword) {
  await api.put('/auth/password', {
    currentPassword,
    newPassword,
  });
  return true;
}
