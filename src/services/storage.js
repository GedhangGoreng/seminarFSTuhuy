import { buildSeedData } from '../mock/seedData';

const STORAGE_PREFIX = 'fst_scms_v1_';
const SESSION_KEY = `${STORAGE_PREFIX}session`;
const INIT_KEY = `${STORAGE_PREFIX}initialized`;

const TABLES = [
  'users',
  'categories',
  'events',
  'speakers',
  'event_speakers',
  'schedules',
  'registrations',
  'papers',
  'certificates',
  'reviews',
  'notifications',
  'certificate_templates',
];

export function initializeDatabase(forceReset = false) {
  if (!forceReset && localStorage.getItem(INIT_KEY) === 'true') {
    return;
  }
  const seed = buildSeedData();
  for (const table of TABLES) {
    localStorage.setItem(`${STORAGE_PREFIX}${table}`, JSON.stringify(seed[table]));
  }
  localStorage.setItem(INIT_KEY, 'true');
}

export function getTable(tableName) {
  initializeDatabase();
  const raw = localStorage.getItem(`${STORAGE_PREFIX}${tableName}`);
  if (!raw) return tableName === 'certificate_templates' ? {} : [];
  try {
    return JSON.parse(raw);
  } catch {
    return tableName === 'certificate_templates' ? {} : [];
  }
}

export function setTable(tableName, data) {
  localStorage.setItem(`${STORAGE_PREFIX}${tableName}`, JSON.stringify(data));
  return data;
}

export function nextId(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return 1;
  return Math.max(...rows.map((r) => Number(r.id) || 0)) + 1;
}

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(user) {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  const { password, ...safeUser } = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
}

/**
 * Simulates slight network latency for realistic async service behavior.
 */
export function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
