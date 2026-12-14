import multer from 'multer';
import { safeUnlink } from './upload.js';
import { sendError } from '../utils/response.js';

export function errorHandler(err, req, res, _next) {
  if (req.file?.path) {
    safeUnlink(req.file.path);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'Ukuran berkas melebihi batas maksimal yang diizinkan.', 400, undefined, 'LIMIT_FILE_SIZE');
    }
    return sendError(res, `Kesalahan unggah berkas: ${err.message}`, 400, undefined, err.code);
  }

  if (err?.name === 'AppError' || err?.status) {
    return sendError(res, err.message, err.status || 400, err.errors, err.code);
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    return sendError(res, 'Data duplikat sudah ada.', 409, undefined, 'DUPLICATE_ENTRY');
  }

  if (err?.type === 'entity.parse.failed') {
    return sendError(res, 'Format JSON pada request body tidak valid.', 400, undefined, 'INVALID_JSON');
  }

  console.error('Unhandled backend error:', err);
  return sendError(res, 'Terjadi kesalahan pada server.', 500, undefined, 'INTERNAL_ERROR');
}
