import { api } from './api';
import {
  mapAttendanceToApi,
  mapRegistrationFromApi,
  mapRegStatusToApi,
} from './mappers';

export async function getRegistrations(filters = {}) {
  const params = {};
  if (filters.event_id && filters.event_id !== 'all') params.event_id = filters.event_id;
  if (filters.status && filters.status !== 'all') {
    params.status = mapRegStatusToApi(filters.status);
  }
  if (filters.attendance && filters.attendance !== 'all') {
    params.attendance = mapAttendanceToApi(filters.attendance);
  }
  if (filters.search) params.search = filters.search;

  if (filters.paginate) {
    params.page = filters.page || 1;
    params.limit = filters.limit || 8;
  } else {
    params.page = filters.page || 1;
    params.limit = filters.limit || 500;
  }

  const res = await api.get('/registrations', { params });
  const items = (res.data.data || []).map(mapRegistrationFromApi);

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

export async function getRegistrationsByUser(_userId) {
  const res = await api.get('/registrations/me');
  return (res.data.data || []).map(mapRegistrationFromApi);
}

export async function getRegistrationById(id) {
  const list = await getRegistrationsByUser();
  return list.find((r) => r.id === Number(id)) || null;
}

export async function registerToEvent({ event_id, payment_proof = null }) {
  const fd = new FormData();
  fd.append('event_id', String(event_id));
  if (payment_proof instanceof File) {
    fd.append('payment_proof', payment_proof);
  }

  const res = await api.post('/registrations', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapRegistrationFromApi(res.data.data);
}

export async function reuploadPaymentProof(registrationId, paymentProofFile) {
  const fd = new FormData();
  if (paymentProofFile instanceof File) {
    fd.append('payment_proof', paymentProofFile);
  }

  const res = await api.put(`/registrations/${registrationId}/payment`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return mapRegistrationFromApi(res.data.data);
}

export async function verifyRegistration(registrationId, { status, reject_reason = '' }) {
  const res = await api.patch(`/registrations/${registrationId}/status`, {
    status: mapRegStatusToApi(status),
    reject_reason,
  });
  return mapRegistrationFromApi(res.data.data);
}

export async function markAttendance(registrationId, attendance) {
  const res = await api.patch(`/registrations/${registrationId}/attendance`, {
    attendance: mapAttendanceToApi(attendance),
  });
  return mapRegistrationFromApi(res.data.data);
}
