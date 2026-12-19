'use strict';

/**
 * authService.js — Authentication business logic.
 *
 * This layer sits between the controller and the database.
 * Controllers handle HTTP concerns (parsing request, sending response).
 * Services handle business logic (password hashing, token generation, etc.)
 *
 * Security decisions:
 * - bcrypt cost factor 12 — strong enough for production, fast enough for tests.
 * - JWT stored in HTTP-only, Secure (production), SameSite=Strict cookie.
 *   This prevents XSS from reading the token.
 * - Login failure always returns the same generic message regardless of whether
 *   the email or password was wrong. This prevents user enumeration attacks.
 * - The JWT payload contains only the minimum required data: userId and role.
 *   It never contains the password hash or sensitive profile data.
 */

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');

const BCRYPT_ROUNDS = 12;

// ── Token helpers ─────────────────────────────────────────────────────────────

/**
 * Generate a signed JWT containing userId and role.
 * Expiry comes from the JWT_EXPIRES_IN env variable (default 7d).
 */
const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

/**
 * Attach the JWT as an HTTP-only cookie on the response.
 *
 * Cookie flags:
 * - httpOnly: true  — JavaScript cannot read this cookie (XSS protection)
 * - secure: true    — Only sent over HTTPS (set in production only)
 * - sameSite: strict — Not sent with cross-site requests (CSRF protection)
 * - maxAge           — Matches the JWT expiry (7 days in ms)
 */
const attachCookie = (res, token) => {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  res.cookie('nestora_token', token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'strict',
    maxAge: sevenDaysMs,
  });
};

// ── Service functions ─────────────────────────────────────────────────────────

/**
 * register — create a new user account.
 *
 * Throws an error with statusCode 409 if the email is already registered.
 * Returns the new user document (without passwordHash).
 */
const register = async ({ name, email, password }) => {
  // Check for duplicate email before attempting to insert.
  // Mongoose will also throw a duplicate key error (code 11000) which the
  // error handler catches, but we check here to return a clearer message.
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    const err = new Error('An account with this email already exists.');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    passwordHash,
    // role defaults to 'user' — never accept role from client input
  });

  return user;
};

/**
 * login — verify credentials and return a token.
 *
 * Always returns the same error message whether the email doesn't exist
 * or the password is wrong (prevents user enumeration).
 */
const login = async ({ email, password }) => {
  // Explicitly select passwordHash — it has select:false on the schema.
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  // Generic message for both "email not found" and "wrong password"
  const invalidMsg = 'Invalid email or password.';

  if (!user) {
    const err = new Error(invalidMsg);
    err.statusCode = 401;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error('This account has been deactivated. Please contact support.');
    err.statusCode = 403;
    throw err;
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    const err = new Error(invalidMsg);
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken(user._id.toString(), user.role);

  // Return user without passwordHash (toJSON transform handles this)
  const userObj = user.toJSON();
  return { user: userObj, token };
};

/**
 * getMe — fetch the authenticated user's profile.
 * userId comes from the verified JWT, not from client input.
 */
const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

module.exports = { register, login, getMe, generateToken, attachCookie };
