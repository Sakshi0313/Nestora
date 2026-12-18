'use strict';

/**
 * db.js — MongoDB connection manager.
 *
 * Responsibilities:
 * - Connect to MongoDB using the URI from environment config.
 * - Log connection events clearly.
 * - Disconnect cleanly on application shutdown.
 *
 * Design decisions:
 * - connectDB() is async so server.js can await it before starting
 *   the HTTP server. This prevents the API from accepting requests
 *   before the database is ready.
 * - Mongoose handles internal reconnection automatically via its
 *   built-in connection pool, so no manual retry loop is needed here.
 * - disconnectDB() is exported for use in graceful shutdown and tests.
 */

const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.mongoUri, {
      // These options silence deprecation warnings and are recommended
      // for production Mongoose 8.x connections.
      serverSelectionTimeoutMS: 5000, // Fail fast in dev if Atlas URI is wrong
      socketTimeoutMS: 45000,
    });

    console.log(`[Nestora] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Nestora] MongoDB connection failed: ${error.message}`);
    // Exit so the process manager (nodemon/pm2) can restart with fresh state.
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('[Nestora] MongoDB connection closed.');
  } catch (error) {
    console.error(`[Nestora] Error closing MongoDB connection: ${error.message}`);
  }
};

// Log subsequent connection events (useful in production monitoring).
mongoose.connection.on('disconnected', () => {
  console.warn('[Nestora] MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[Nestora] MongoDB error: ${err.message}`);
});

module.exports = { connectDB, disconnectDB };
