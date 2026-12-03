import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { env } from './config/env.js';
import { csrfGuard } from './middlewares/csrf.js';
import { errorHandler } from './middlewares/error.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { catalogRoutes } from './modules/catalog/catalog.routes.js';
import { profileRoutes } from './modules/profile/profile.routes.js';
import { applicationRoutes } from './modules/applications/applications.routes.js';
import { documentRoutes } from './modules/documents/documents.routes.js';
import { verificationRoutes } from './modules/verification/verification.routes.js';
import { selectionRoutes } from './modules/selection/selection.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { publicRoutes } from './modules/public/public.routes.js';
import { securityAudit } from './security/audit.js';
import { oidcRoutes } from './modules/auth/oidc.routes.js';
import { requestTelemetry } from './blue-team/telemetry.js';

export const app = express();

app.disable('x-powered-by');
app.use(requestTelemetry);
app.use(helmet({ contentSecurityPolicy: { directives: {
  'upgrade-insecure-requests': env.NODE_ENV === 'production' ? [] : null,
} } }));
app.use(cookieParser());
app.use('/api', securityAudit);
app.use(express.json({ limit: '100kb' }));
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });

if (process.env.DEBUG_REQUESTS === '1') {
  let count = 0;
  app.use((req, _res, next) => {
    count += 1;
    const ua = String(req.headers['user-agent'] ?? '').slice(0, 80).replace(/\n/g, ' ');
    // eslint-disable-next-line no-console
    console.log(`[req-debug] ${count} ${req.method} ${req.path} ua=${ua}`);
    next();
  });
}

const noop = (_req: express.Request, _res: express.Response, next: express.NextFunction) => next();

const globalLimiter =
  env.NODE_ENV === 'test'
    ? noop
    : rateLimit({
        windowMs: 60 * 1000,
        limit: env.RATE_LIMIT_MAX,
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan' } },
      });
app.use(globalLimiter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1/auth/oidc', csrfGuard, oidcRoutes);
app.use('/api/v1/auth', csrfGuard, authRoutes);
app.use('/api/v1', csrfGuard, publicRoutes);
app.use('/api/v1/catalog', csrfGuard, catalogRoutes);
app.use('/api/v1/siswa/profil', csrfGuard, profileRoutes);
app.use('/api/v1/pendaftaran', csrfGuard, applicationRoutes);
app.use('/api/v1/dokumen', csrfGuard, documentRoutes);
app.use('/api/v1/verifikasi', csrfGuard, verificationRoutes);
app.use('/api/v1/hasil-seleksi', csrfGuard, selectionRoutes);
app.use('/api/v1/admin', csrfGuard, adminRoutes);
app.use('/api/v1/dashboard', csrfGuard, dashboardRoutes);

if (env.FRONTEND_DIST) {
  const distDir = path.resolve(process.cwd(), env.FRONTEND_DIST);
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan' } });
});

app.use(errorHandler);
