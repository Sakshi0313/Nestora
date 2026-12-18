'use strict';

const { Router } = require('express');

const router = Router();

/**
 * GET /api/health
 *
 * A lightweight liveness probe used by CI pipelines, deployment platforms,
 * and the Module 0 verification step to confirm the API is reachable.
 */
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Nestora API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

module.exports = router;
