'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const healthRouter = require('./routes/health');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ─── Security headers ─────────────────────────────────────────────────────────
app.use(helmet());

// ─── Request logging ──────────────────────────────────────────────────────────
// Use 'combined' format in production (includes IP and user-agent for auditing).
// Use 'dev' in development for compact, colour-coded output.
// Suppress entirely during tests to keep test output clean.
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ─── CORS ─────────────────────────────────────────────────────────────────────
// Only the configured frontend origin is allowed.
// Never use a wildcard origin with credentials.
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Body parsing ─────────────────────────────────────────────────────────────
// 10 KB cap prevents oversized payload attacks.
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── Global rate limiter ──────────────────────────────────────────────────────
// 100 requests per 15 minutes per IP.
// Auth routes will have a stricter limiter added in Module 2.
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use(globalLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api', healthRouter);
// Additional routers are registered here as modules are completed.

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use(notFound);

// ─── Centralized error handler ────────────────────────────────────────────────
// Must be last — Express identifies it by its four-parameter signature.
app.use(errorHandler);

module.exports = app;
