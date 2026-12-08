const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const { getEnvConfig } = require('./config/env');
const sanitizeRequest = require('./middleware/sanitize');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./modules/auth/routes/authRoutes');
const customerRoutes = require('./modules/customers/routes/customerRoutes');
const loanRoutes = require('./modules/loan/routes/loanRoutes');
const adminRoutes = require('./modules/admin/routes/adminRoutes');
const underwritingRoutes = require('./modules/admin/routes/underwritingRoutes');
const auditLogRoutes = require('./modules/admin/routes/auditLogRoutes');
const analyticsRoutes = require('./modules/analytics/routes/analyticsRoutes');
const notificationRoutes = require('./modules/notification/routes/notificationRoutes');
const systemRoutes = require('./modules/system/routes/systemRoutes');

function isOriginAllowed(origin) {
  if (!origin) return true;

  const normalizedOrigin = String(origin).trim().replace(/\/+$/, '');
  const { allowedOrigins, nodeEnv } = getEnvConfig();
  if (allowedOrigins.includes(normalizedOrigin)) return true;

  try {
    const { protocol, hostname } = new URL(normalizedOrigin);
    if (nodeEnv !== 'production') {
      const isLocal = (protocol === 'http:' || protocol === 'https:') &&
        (hostname === 'localhost' || hostname === '127.0.0.1');
      if (isLocal) return true;
    }
    return false;
  } catch {
    return false;
  }
}

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: (origin, cb) => {
    if (isOriginAllowed(origin)) return cb(null, true);
    const err = new Error(`CORS: origin not allowed — ${origin}`);
    err.statusCode = 403;
    return cb(err);
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(sanitizeRequest);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.use('/api', apiLimiter);

// ---------------------------------------------------------------------------
// Health & root
// ---------------------------------------------------------------------------
app.get('/', (_req, res) => {
  res.json({ service: 'CreditWise Loan Approval API', status: 'running', version: '2.0.0' });
});

app.get(['/health', '/api/health', '/api/v1/health'], (_req, res) => {
  const dbReadyState = mongoose.connection.readyState;
  const dbStatusMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    status: 'healthy',
    database: dbStatusMap[dbReadyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// Versioned Enterprise API v1 Boundaries
// ---------------------------------------------------------------------------
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/loans', loanRoutes);
app.use('/api/v1/applications', loanRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/underwriting', underwritingRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/audit-logs', auditLogRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/system', systemRoutes);

// ---------------------------------------------------------------------------
// Backwards-Compatible Legacy /api/* Aliases
// ---------------------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);

// ---------------------------------------------------------------------------
// 404 & centralized error handler
// ---------------------------------------------------------------------------
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
