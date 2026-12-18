'use strict';

// Load environment variables before any other module reads process.env.
require('dotenv').config();

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

/**
 * start() — connect to MongoDB first, then open the HTTP server.
 *
 * Starting the server only after a successful DB connection ensures the API
 * never accepts requests when the database is unavailable. If connectDB()
 * throws, the process exits and the process manager (nodemon/pm2) can restart.
 */
const start = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(
      `Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`
    );
  });

  // ── Graceful shutdown ────────────────────────────────────────────────────
  // On SIGTERM/SIGINT: stop accepting new connections, close existing ones,
  // then disconnect from MongoDB before exiting.
  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      logger.info('HTTP server closed. Goodbye.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Catch unhandled promise rejections — log and exit so the process
  // manager can restart with fresh state.
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection:', reason);
    server.close(async () => {
      await disconnectDB();
      process.exit(1);
    });
  });
};

start();
