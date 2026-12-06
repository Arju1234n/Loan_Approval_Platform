const { sanitizeInPlace } = require('../utils/security');

/**
 * Express 5-safe NoSQL injection sanitizer.
 * Mutates req.body, req.params, and req.query objects in-place without reassigning req.query.
 */
const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    sanitizeInPlace(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    sanitizeInPlace(req.params);
  }
  if (req.query && typeof req.query === 'object') {
    sanitizeInPlace(req.query);
  }
  next();
};

module.exports = sanitizeRequest;
