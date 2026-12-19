'use strict';

/**
 * authorize.js — Role-Based Access Control middleware.
 *
 * Usage:
 *   router.get('/admin/dashboard', authenticate, authorize('admin'), handler)
 *   router.get('/profile', authenticate, authorize('user', 'admin'), handler)
 *
 * Must always be used AFTER authenticate, because it reads req.user which
 * authenticate populates.
 *
 * Returns 403 (Forbidden) rather than 401 (Unauthorized) because the user IS
 * authenticated — they just lack the required role.
 *
 * Security note:
 * - Role is read from the verified JWT payload (req.user.role), not from any
 *   client-supplied header or body field.
 * - This means role elevation requires re-issuing a new JWT, which only the
 *   server can do.
 */

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      // authenticate should have run first — this is a programming error
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    }

    next();
  };
};

module.exports = authorize;
