'use strict';

/**
 * authController.js — HTTP handlers for auth endpoints.
 *
 * Controllers are thin: they extract data from the request, call the service,
 * and return a standardized response. All business logic lives in authService.
 */

const authService = require('../services/authService');

// ── POST /api/auth/register ───────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const user = await authService.register({ name, email, password });
    const token = authService.generateToken(user._id.toString(), user.role);
    authService.attachCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/login ──────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });
    authService.attachCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
const logout = (_req, res) => {
  // Clear the cookie by setting it to expire immediately.
  res.cookie('nestora_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    expires: new Date(0),
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
// authenticate middleware runs before this and attaches req.user
const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.userId);
    res.status(200).json({
      success: true,
      message: 'User profile retrieved.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getMe };
