import { sendError } from '../utils/response.js';

export function roleRequired(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Autentikasi diperlukan.', 401, undefined, 'UNAUTHORIZED');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        'Akses ditolak. Anda tidak memiliki izin untuk aksi ini.',
        403,
        undefined,
        'FORBIDDEN'
      );
    }
    return next();
  };
}
