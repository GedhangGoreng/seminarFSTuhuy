import { api } from './api';

export async function getUsers(filters = {}) {
  const params = {};
  if (filters.role && filters.role !== 'all') params.role = filters.role;
  if (filters.status && filters.status !== 'all') params.status = filters.status;
  if (filters.search) params.search = filters.search;

  if (filters.paginate) {
    params.page = filters.page || 1;
    params.limit = filters.limit || 8;
  } else {
    params.page = filters.page || 1;
    params.limit = filters.limit || 500;
  }

  const res = await api.get('/users', { params });
  const items = res.data.data || [];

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

export async function getParticipants(searchOrFilters = '') {
  if (typeof searchOrFilters === 'object' && searchOrFilters !== null) {
    return getUsers({ role: 'peserta', ...searchOrFilters });
  }
  return getUsers({ role: 'peserta', search: searchOrFilters });
}

export async function getUserById(id) {
  const res = await api.get(`/users/${id}`);
  return res.data.data;
}

export async function updateUser(id, data) {
  const res = await api.put(`/users/${id}`, data);
  return res.data.data;
}

export async function deleteUser(id) {
  await api.delete(`/users/${id}`);
  return true;
}

export async function toggleUserActive(id) {
  const res = await api.patch(`/users/${id}/active`);
  return res.data.data;
}

export async function changeUserRole(id, role) {
  const res = await api.patch(`/users/${id}/role`, { role });
  return res.data.data;
}
