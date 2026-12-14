import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { sendError, sendSuccess } from './utils/response.js';

import authRoutes from './routes/authRoutes.js';
import categoriesRoutes from './routes/categoriesRoutes.js';
import certificatesRoutes from './routes/certificatesRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import eventsRoutes from './routes/eventsRoutes.js';
import notificationsRoutes from './routes/notificationsRoutes.js';
import papersRoutes from './routes/papersRoutes.js';
import registrationsRoutes from './routes/registrationsRoutes.js';
import reportsRoutes from './routes/reportsRoutes.js';
import reviewsRoutes from './routes/reviewsRoutes.js';
import schedulesRoutes from './routes/schedulesRoutes.js';
import speakersRoutes from './routes/speakersRoutes.js';
import usersRoutes from './routes/usersRoutes.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS.'));
    },
    credentials: true,
  })
);

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Protect papers folder from unauthenticated direct static download
app.use('/uploads/papers', (_req, res) => {
  return sendError(
    res,
    'Akses langsung ke berkas makalah tidak diizinkan. Gunakan endpoint /api/papers/:id/download.',
    403,
    undefined,
    'FORBIDDEN'
  );
});

app.use('/uploads', express.static(env.uploadsDir));

app.get('/api/health', (_req, res) => {
  return sendSuccess(res, { status: 'ok', service: 'fst-seminar-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/speakers', speakersRoutes);
app.use('/api/schedules', schedulesRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/papers', papersRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((_req, res) => {
  return sendError(res, 'Endpoint tidak ditemukan.', 404, undefined, 'NOT_FOUND');
});

app.use(errorHandler);

export default app;
