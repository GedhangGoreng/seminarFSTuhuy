/**
 * Date & time formatting utilities respecting active UI language (id / en).
 */

export function formatDate(dateStr, lang = 'id', options = {}) {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const locale = lang === 'en' ? 'en-US' : 'id-ID';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(parsed);
}

export function formatShortDate(dateStr, lang = 'id') {
  return formatDate(dateStr, lang, { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(dateStr, lang = 'id') {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const locale = lang === 'en' ? 'en-US' : 'id-ID';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function formatTimeRange(startTime, endTime) {
  if (!startTime && !endTime) return '-';
  const s = startTime ? String(startTime).slice(0, 5) : '';
  const e = endTime ? String(endTime).slice(0, 5) : '';
  return e ? `${s} - ${e} WIB` : `${s} WIB`;
}

export function isPastDate(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return target < today;
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  return diff;
}
