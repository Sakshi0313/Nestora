'use strict';

/**
 * env.js — Validated environment variable loader.
 *
 * Reads process.env after dotenv has populated it and validates that every
 * required variable is present. The application refuses to start if any
 * required variable is missing, which prevents silent misconfiguration in
 * staging or production.
 *
 * Import this module wherever a config value is needed instead of reading
 * process.env directly — it gives one place to audit all config usage.
 */

// In test mode, mongodb-memory-server supplies the URI at runtime so
// MONGODB_URI is not required in process.env at startup.
const required = process.env.NODE_ENV === 'test'
  ? ['JWT_SECRET']
  : ['MONGODB_URI', 'JWT_SECRET'];

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(
    `[Nestora] Missing required environment variables: ${missing.join(', ')}\n` +
      'Copy .env.example to server/.env and fill in the values.'
  );
  process.exit(1);
}

const env = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',

  mongoUri: process.env.MONGODB_URI,

  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

module.exports = env;
