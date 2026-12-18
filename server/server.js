'use strict';

// Load environment variables before anything else.
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[Nestora] Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

// Graceful shutdown — close the HTTP server on SIGTERM/SIGINT.
// The database connection will be added in Module 1 and torn down here too.
const shutdown = (signal) => {
  console.log(`[Nestora] ${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('[Nestora] HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Catch unhandled promise rejections — log and exit so the process manager restarts.
process.on('unhandledRejection', (reason) => {
  console.error('[Nestora] Unhandled rejection:', reason);
  server.close(() => process.exit(1));
});
