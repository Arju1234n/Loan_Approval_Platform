const { getEnvConfig } = require('../config/env');

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, _next) => {
  const { nodeEnv } = getEnvConfig();

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';

  if (err.name === 'MulterError') {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 422;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded file exceeds the 5 MB size limit.'
      : err.message;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'} format.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 422;
    message = Object.values(err.errors || {})
      .map((e) => e.message)
      .join(' ') || 'Database validation failed.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const dupField = Object.keys(err.keyPattern || {})[0] || 'resource';
    message = `Duplicate ${dupField} already exists.`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token.';
  } else if (message.startsWith('CORS:')) {
    statusCode = 403;
  }

  if (statusCode >= 500 && nodeEnv !== 'test') {
    console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}: ${err.message}`);
  }

  if (statusCode >= 500 && nodeEnv === 'production') {
    message = 'Internal server error.';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFoundHandler, errorHandler };
