import { delay, getTable, setTable } from './storage';

function sanitizeUser(u) {
  const { password, ...rest } = u;
  return rest;
}

export async function getUsers(filters = {}) {
  await delay(70);
  let users = getTable('users').map(sanitizeUser);

  if (filters.role && filters.role !== 'all') {
    users = users.filter((u) => u.role === filters.role);
  }
  if (filters.status && filters.status !== 'all') {
    const wantActive = filters.status === 'active';
    users = users.filter((u) => Boolean(u.is_active) === wantActive);
  }
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    users = users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.nim_nip.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.institution.toLowerCase().includes(q)
    );
  }

  return users;
}

export async function getParticipants(search = '') {
  return getUsers({ role: 'peserta', search });
}

export async function getUserById(id) {
  await delay(50);
  const user = getTable('users').find((u) => u.id === Number(id));
  return user ? sanitizeUser(user) : null;
}

export async function updateUser(id, data) {
  await delay();
  const users = getTable('users');
  const idx = users.findIndex((u) => u.id === Number(id));
  if (idx === -1) throw new Error('USER_NOT_FOUND');

  users[idx] = {
    ...users[idx],
    name: data.name.trim(),
    nim_nip: data.nim_nip.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    institution: data.institution.trim(),
  };
  setTable('users', users);
  return sanitizeUser(users[idx]);
}

export async function deleteUser(id) {
  await delay();
  const numId = Number(id);
  setTable('users', getTable('users').filter((u) => u.id !== numId));
  setTable('registrations', getTable('registrations').filter((r) => r.user_id !== numId));
  return true;
}

export async function toggleUserActive(id) {
  await delay(60);
  const users = getTable('users');
  const idx = users.findIndex((u) => u.id === Number(id));
  if (idx === -1) throw new Error('USER_NOT_FOUND');
  users[idx].is_active = !users[idx].is_active;
  setTable('users', users);
  return sanitizeUser(users[idx]);
}

export async function changeUserRole(id, role) {
  await delay(60);
  const users = getTable('users');
  const idx = users.findIndex((u) => u.id === Number(id));
  if (idx === -1) throw new Error('USER_NOT_FOUND');
  users[idx].role = role;
  setTable('users', users);
  return sanitizeUser(users[idx]);
}
