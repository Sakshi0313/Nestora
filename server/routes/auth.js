'use strict';

/**
 * auth.js — Authentication route definitions.
 *
 * All routes are prefixed with /api/auth in app.js.
 *
 * Rate limiting:
 * - Register and login have a strict limiter (10 attempts / 15 min / IP).
 *   This slows down credential stuffing and brute-force attacks.
 * - GET /me and POST /logout use the global limiter from app.js.
 */

const { Router } = require('express');
const rateLimit = require('express-rate-limit');

const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { registerRules, loginRules, validate } = require('../validators/authValidators');

const router = Router();

// Strict rate limiter for credential endpoints.
// Disabled in test environment so the test suite can make many requests
// without hitting the limit — rate limiting is verified separately.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 0 : 10, // 0 = unlimited in test
  skip: () => process.env.NODE_ENV === 'test',
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

// POST /api/auth/register
router.post('/register', authLimiter, registerRules, validate, authController.register);

// POST /api/auth/login
router.post('/login', authLimiter, loginRules, validate, authController.login);

// POST /api/auth/logout
router.post('/logout', authController.logout);

// GET /api/auth/me  — requires valid JWT
router.get('/me', authenticate, authController.getMe);

module.exports = router;
