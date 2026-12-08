const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const INSECURE_PLACEHOLDERS = new Set([
  'your_jwt_secret_here',
  'your_super_secret_jwt_key',
  'dev-secret',
  'changeme',
]);

function normalizeOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '');
}

function getEnvConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number(process.env.PORT) || 5000;
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || '';
  const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'production' ? '' : 'dev-secret');
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const mlServiceUrl = (process.env.ML_SERVICE_URL || process.env.ML_ENGINE_URL || 'embedded').trim();
  const clientUrl = normalizeOrigin(process.env.CLIENT_URL || 'http://localhost:5173');
  const adminClientUrl = normalizeOrigin(process.env.ADMIN_CLIENT_URL || process.env.ADMIN_URL || 'http://localhost:5174');
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.resolve(__dirname, '../../uploads'));
  const rawAllowedOrigins = process.env.ALLOWED_ORIGINS || '';
  const allowedOrigins = [
    clientUrl,
    adminClientUrl,
    ...rawAllowedOrigins.split(',').map(normalizeOrigin).filter(Boolean),
  ].filter(Boolean);

  return {
    nodeEnv,
    port,
    mongoUri,
    jwtSecret,
    jwtExpiresIn,
    mlServiceUrl: mlServiceUrl.replace(/\/+$/, ''),
    clientUrl,
    adminClientUrl,
    uploadDir,
    allowedOrigins: Array.from(new Set(allowedOrigins)),
    email: {
      host: process.env.EMAIL_HOST || '',
      port: Number(process.env.EMAIL_PORT || 587),
      secure: process.env.EMAIL_SECURE === 'true',
      user: process.env.EMAIL_USER || '',
      pass: process.env.EMAIL_PASS || '',
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || '',
    },
  };
}

function validateEnv({ requireMongo = true } = {}) {
  const cfg = getEnvConfig();
  const errors = [];
  const warnings = [];

  if (!Number.isInteger(cfg.port) || cfg.port <= 0 || cfg.port > 65535) {
    errors.push(`Invalid PORT value: "${process.env.PORT}". Expected an integer between 1 and 65535.`);
  }

  if (requireMongo && !cfg.mongoUri) {
    errors.push('MONGODB_URI is required.');
  }

  if (cfg.nodeEnv === 'production') {
    if (!process.env.JWT_SECRET || INSECURE_PLACEHOLDERS.has(cfg.jwtSecret)) {
      errors.push('JWT_SECRET must be set to a strong non-placeholder secret in production.');
    }
  } else if (!process.env.JWT_SECRET) {
    warnings.push('JWT_SECRET is not set; using development fallback secret.');
  }

  if (cfg.mlServiceUrl && cfg.mlServiceUrl !== 'embedded') {
    try {
      new URL(cfg.mlServiceUrl);
    } catch {
      errors.push(`Invalid ML_SERVICE_URL / ML_ENGINE_URL: "${cfg.mlServiceUrl}".`);
    }
  }

  if (warnings.length > 0 && cfg.nodeEnv !== 'test') {
    warnings.forEach((warning) => console.warn(`[Config Warning] ${warning}`));
  }

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n - ${errors.join('\n - ')}`);
  }

  return cfg;
}

module.exports = { getEnvConfig, validateEnv };
