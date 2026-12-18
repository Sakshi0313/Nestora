'use strict';

/**
 * errorHandler.js — Centralized error handling middleware.
 *
 * Must be the LAST middleware registered in app.js (after all routes and the
 * notFound handler). Express identifies it as an error handler because it
 * declares four parameters: (err, req, res, next).
 *
 * Responsibilities:
 * - Normalize error shape to the standard Nestora response format.
 * - Map known error types to appropriate HTTP status codes.
 * - Strip stack traces and internal messages in production.
 * - Never expose database internals or file paths to the client.
 *
 * Error types handled:
 * - Mongoose ValidationError  → 400
 * - Mongoose CastError        → 400 (invalid ObjectId)
 * - MongoDB duplicate key     → 409
 * - JWT errors                → 401 (handled in auth middleware, forwarded here)
 * - Explicit err.statusCode   → used as-is
 * - Everything else           → 500
 */

const logger = require('../utils/logger');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'An unexpected error occurred.';
  let errors = [];

  // ── Mongoose document validation failure ──────────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed.';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // ── Mongoose CastError — usually a malformed MongoDB ObjectId ────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field '${err.path}'.`;
  }

  // ── MongoDB duplicate key (e.g. duplicate email) ─────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  }

  // ── JWT errors (forwarded from auth middleware) ───────────────────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired.';
  }

  // ── Log the error (never log full error in production responses) ──────────
  // Log 5xx errors always; log 4xx only in development to reduce noise.
  if (statusCode >= 500) {
    logger.error(`${statusCode} — ${message}`, err.stack || '');
  } else {
    logger.debug(`${statusCode} — ${message}`);
  }

  // ── Build the response ────────────────────────────────────────────────────
  const body = {
    success: false,
    message:
      process.env.NODE_ENV === 'production' && statusCode >= 500
        ? 'An unexpected error occurred.'
        : message,
  };

  if (errors.length > 0) {
    body.errors = errors;
  }

  // Include stack trace only in development for easier debugging.
  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

module.exports = errorHandler;
