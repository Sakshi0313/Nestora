'use strict';

/**
 * notFound.js — 404 middleware.
 *
 * Mounted after all route definitions. Any request that reaches this
 * middleware did not match a registered route.
 *
 * Returns the standard Nestora error response shape so frontend Axios
 * interceptors can handle 404s uniformly.
 */

const notFound = (_req, res) => {
  res.status(404).json({
    success: false,
    message: 'The requested resource does not exist.',
  });
};

module.exports = notFound;
