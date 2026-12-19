'use strict';

/**
 * authenticate.js — JWT verification middleware.
 *
 * Checks for a valid JWT in:
 * 1. The HTTP-only cookie (primary — used by browser clients)
 * 2. The Authorization header as Bearer token (fallback — used by API clients
 *    and test suites that cannot set cookies easily)
 *
 * On success: attaches { userId, role } to req.user and calls next().
 * On failure: returns 401 — never calls next() with the error so the
 *             route handler is never reached with an invalid token.
 *
 * Security note:
 * - The cookie is preferred because it is inaccessible to JavaScript (XSS safe).
 * - The Bearer token fallback is acceptable for server-to-server or test use.
 * - Both paths verify the JWT signature and expiry.
 */

const jwt = require('jsonwebtoken');
const env = require('../config/env');

const authenticate = (req, res, next) => {
  let token;

  // 1. Try HTTP-only cookie first
  if (req.cookies && req.cookies.nestora_token) {
    token = req.cookies.nestora_token;
  }
  // 2. Fall back to Authorization: Bearer <token>
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.',
    });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    // Attach only what routes need — not the full user document
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch (err) {
    // jwt.verify throws JsonWebTokenError or TokenExpiredError
    const message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid authentication token.';

    return res.status(401).json({ success: false, message });
  }
};

module.exports = authenticate;
