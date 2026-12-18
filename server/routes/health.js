'use strict';

const { Router } = require('express');
const mongoose = require('mongoose');

const router = Router();

/**
 * GET /api/health
 *
 * Liveness + readiness probe.
 *
 * Returns:
 * - API status
 * - Database connection state (0=disconnected, 1=connected, 2=connecting, 3=disconnecting)
 * - Timestamp
 * - Environment
 *
 * A deployment platform or CI pipeline can poll this endpoint to confirm
 * both the HTTP server and the database are healthy before routing traffic.
 */
router.get('/health', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState] ?? 'unknown';

  const isHealthy = dbState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy ? 'Nestora API is running' : 'Nestora API is running but database is not connected',
    data: {
      status: isHealthy ? 'ok' : 'degraded',
      database: dbStatus,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

module.exports = router;
