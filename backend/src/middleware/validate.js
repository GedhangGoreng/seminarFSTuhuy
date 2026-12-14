import { validationResult } from 'express-validator';
import { safeUnlink } from './upload.js';
import { sendError } from '../utils/response.js';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    if (req.file?.path) {
      safeUnlink(req.file.path);
    }
    const errors = result.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
    return sendError(res, errors[0]?.message || 'Validasi input gagal.', 400, errors, 'VALIDATION_ERROR');
  }
  return next();
}
