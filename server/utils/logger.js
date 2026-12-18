'use strict';

/**
 * logger.js — Lightweight structured logger.
 *
 * Wraps console methods so we have a single place to:
 * - Add log levels.
 * - Suppress logs during testing (NODE_ENV=test).
 * - Swap to a full logging library (e.g. Winston) in the future without
 *   touching every file that imports this module.
 *
 * Security note: never pass passwords, JWTs, cookies, or secrets to any
 * logger method. Log the event (e.g. "Login failed for user X"), not the
 * credential.
 */

const isTest = process.env.NODE_ENV === 'test';

const logger = {
  info: (...args) => {
    if (!isTest) console.log('[INFO]', ...args);
  },
  warn: (...args) => {
    if (!isTest) console.warn('[WARN]', ...args);
  },
  error: (...args) => {
    // Errors are logged even in test mode so test failures surface clearly.
    console.error('[ERROR]', ...args);
  },
  debug: (...args) => {
    if (!isTest && process.env.NODE_ENV === 'development') {
      console.log('[DEBUG]', ...args);
    }
  },
};

module.exports = logger;
