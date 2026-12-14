export function sendSuccess(res, data, status = 200, meta = undefined) {
  const payload = { success: true, data };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(status).json(payload);
}

export function sendError(res, message, status = 400, errors = undefined, code = undefined) {
  const payload = { success: false, message };
  if (code) {
    payload.code = code;
  }
  if (errors !== undefined) {
    payload.errors = errors;
  }
  return res.status(status).json(payload);
}

export class AppError extends Error {
  constructor(message, status = 400, code = undefined, errors = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}
