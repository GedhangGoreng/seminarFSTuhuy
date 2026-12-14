import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';
import { AppError } from '../utils/response.js';

const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const PDF_MIMES = ['application/pdf'];
const PAYMENT_MIMES = [...IMAGE_MIMES, ...PDF_MIMES];

function makeStorage(subdir) {
  const destDir = path.join(env.uploadsDir, subdir);
  fs.mkdirSync(destDir, { recursive: true });
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '';
      const unique = `${Date.now()}-${crypto.randomUUID()}${ext}`;
      cb(null, unique);
    },
  });
}

function createUploader({ subdir, allowedMimes, allowedExtRegex, maxBytes, errorMessage }) {
  return multer({
    storage: makeStorage(subdir),
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimes.includes(file.mimetype) || !allowedExtRegex.test(ext)) {
        return cb(new AppError(errorMessage, 400, 'INVALID_FILE_TYPE'));
      }
      return cb(null, true);
    },
  });
}

const posterMulter = createUploader({
  subdir: 'posters',
  allowedMimes: IMAGE_MIMES,
  allowedExtRegex: /\.(jpe?g|png|webp)$/i,
  maxBytes: 2 * 1024 * 1024,
  errorMessage: 'Poster harus berupa gambar JPG/PNG/WEBP maksimal 2 MB.',
});

const speakerMulter = createUploader({
  subdir: 'speakers',
  allowedMimes: IMAGE_MIMES,
  allowedExtRegex: /\.(jpe?g|png|webp)$/i,
  maxBytes: 2 * 1024 * 1024,
  errorMessage: 'Foto narasumber harus berupa gambar JPG/PNG/WEBP maksimal 2 MB.',
});

const paperMulter = createUploader({
  subdir: 'papers',
  allowedMimes: PDF_MIMES,
  allowedExtRegex: /\.pdf$/i,
  maxBytes: 5 * 1024 * 1024,
  errorMessage: 'Berkas makalah wajib berformat PDF maksimal 5 MB.',
});

const paymentMulter = createUploader({
  subdir: 'payments',
  allowedMimes: PAYMENT_MIMES,
  allowedExtRegex: /\.(jpe?g|png|webp|pdf)$/i,
  maxBytes: 5 * 1024 * 1024,
  errorMessage: 'Bukti pembayaran harus berupa JPG/PNG/WEBP atau PDF.',
});

export function uploadPoster(fieldName = 'poster') {
  return posterMulter.single(fieldName);
}

export function uploadSpeakerPhoto(fieldName = 'photo') {
  return speakerMulter.single(fieldName);
}

export function uploadPaperPdf(fieldName = 'file') {
  return paperMulter.single(fieldName);
}

export function uploadPaymentProof(fieldName = 'payment_proof') {
  return (req, res, next) => {
    paymentMulter.single(fieldName)(req, res, (err) => {
      if (err) return next(err);
      if (req.file && IMAGE_MIMES.includes(req.file.mimetype) && req.file.size > 2 * 1024 * 1024) {
        safeUnlink(req.file.path);
        req.file = undefined;
        return next(
          new AppError('Bukti pembayaran gambar maksimal 2 MB (PDF maksimal 5 MB).', 400, 'LIMIT_FILE_SIZE')
        );
      }
      return next();
    });
  };
}

export function safeUnlink(filePath) {
  if (!filePath) return;
  try {
    const resolved = path.resolve(filePath);
    if (resolved.startsWith(path.resolve(env.uploadsDir)) && fs.existsSync(resolved)) {
      const base = path.basename(resolved);
      if (!base.startsWith('seed-')) {
        fs.unlinkSync(resolved);
      }
    }
  } catch {
    // Ignore cleanup errors
  }
}

export function removeStoredUpload(relPath) {
  if (!relPath || typeof relPath !== 'string') return;
  const cleaned = relPath.replace(/^\/?uploads\//, '');
  safeUnlink(path.join(env.uploadsDir, cleaned));
}
