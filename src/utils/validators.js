/**
 * Shared validation helpers returning i18n keys or descriptive checks.
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[0-9+\-\s()]{8,18}$/;

export function validatePdfFile(file, maxMb = 5) {
  if (!file) return { valid: false, errorKey: 'validation.fileRequired' };
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    return { valid: false, errorKey: 'validation.pdfOnly' };
  }
  if (file.size > maxMb * 1024 * 1024) {
    return { valid: false, errorKey: 'validation.fileTooLarge', params: { max: maxMb } };
  }
  return { valid: true };
}

export function validateImageOrPdfFile(file, maxMb = 5) {
  if (!file) return { valid: false, errorKey: 'validation.fileRequired' };
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf'];
  const extOk = /\.(jpe?g|png|webp|svg|pdf)$/i.test(file.name);
  if (!allowed.includes(file.type) && !extOk) {
    return { valid: false, errorKey: 'validation.imageOrPdfOnly' };
  }
  if (file.size > maxMb * 1024 * 1024) {
    return { valid: false, errorKey: 'validation.fileTooLarge', params: { max: maxMb } };
  }
  return { valid: true };
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
