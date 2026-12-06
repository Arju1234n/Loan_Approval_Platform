const jwt = require('jsonwebtoken');
const User = require('../modules/auth/model/User');
const { getEnvConfig } = require('../config/env');

function extractCookieToken(req, cookieName = 'cw_session') {
  const cookieHeader = req.headers?.cookie;
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=');
    if (k === cookieName) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

// Protect routes - require authentication via Bearer JWT or HttpOnly session cookie
const protect = async (req, res, next) => {
  try {
    let token;
    let usingCookie = false;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else {
      token = extractCookieToken(req);
      usingCookie = Boolean(token);
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized. Token required.' });
    }

    // If authenticating purely via cookie on mutating methods, enforce CSRF header/origin check.
    if (usingCookie && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const csrfHeader = req.get('X-CSRF-Token');
      const csrfCookie = extractCookieToken(req, 'cw_csrf');
      if (!csrfHeader || !csrfCookie || csrfHeader !== csrfCookie) {
        return res.status(403).json({ success: false, message: 'Invalid or missing CSRF token.' });
      }
    }

    const { jwtSecret } = getEnvConfig();
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }
    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: 'Account is disabled. Contact support.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

// Restrict access to specific role(s)
const requireRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions for this resource.' });
  }
  next();
};

// Admin only middleware
const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }
  next();
};

// Customer only middleware
const customerOnly = (req, res, next) => {
  if (req.user?.role !== 'user') {
    return res.status(403).json({ success: false, message: 'Customer account access required.' });
  }
  next();
};

module.exports = { protect, adminOnly, customerOnly, requireRoles };
