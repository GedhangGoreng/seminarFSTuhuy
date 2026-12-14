import { clearAuthSession, getStoredUser, setAuthSession, getAuthToken } from './api';

export function getSession() {
  return getStoredUser();
}

export function saveSession(user) {
  if (!user) {
    clearAuthSession();
    return;
  }
  setAuthSession(getAuthToken(), user);
}
