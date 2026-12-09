export function formatCurrency(amount, lang = 'id') {
  const num = Number(amount) || 0;
  if (num === 0) {
    return lang === 'en' ? 'Free' : 'Gratis';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}
